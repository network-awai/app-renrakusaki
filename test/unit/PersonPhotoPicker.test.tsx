import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createUserRuntime, type ExecutionMode } from "../../osdk/oac-kit.mts";
import { USER_MODEL } from "../../osdk/user-model.mts";
import { PersonPhotoPicker } from "../../src/components/PersonPhotoPicker.tsx";
import {
  createHozonExternalResolver,
  createInMemoryHozonBridge,
  createOsdkPersonPhotoActions,
  type ContactsActionRuntime,
  type HozonPhotoBridge,
  type HozonPhotoFile,
} from "../../src/osdk/hozonPhotoBridge.ts";

const NOW = "2026-12-20T00:00:00.000Z";
const TINY_PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

const VALID_PHOTO: HozonPhotoFile = {
  fileId: "file-avatar-1",
  fileName: "hanako.png",
  mimeType: "image/png",
  previewUrl: TINY_PNG_DATA_URL,
};

function makeHarness(
  bridge: HozonPhotoBridge | null,
  personOverrides: { photoFileId?: string | null; state?: "active" | "trashed" } = {},
) {
  const baseRuntime = createUserRuntime(USER_MODEL, {
    clock: () => NOW,
    resolveExternal: createHozonExternalResolver(bridge),
  });
  const created = baseRuntime.run("create-person", {
    personId: "p-sato",
    displayName: "佐藤 花子",
  });
  expect(created.ok).toBe(true);

  if (personOverrides.photoFileId !== undefined) {
    baseRuntime.stores.Person["p-sato"].photoFileId = personOverrides.photoFileId;
  }
  if (personOverrides.state === "trashed") {
    const trashed = baseRuntime.run("trash-person", { personId: "p-sato" });
    expect(trashed.ok).toBe(true);
  }

  const applyCalls: Array<{
    actionApiName: string;
    mode: ExecutionMode;
    params: Readonly<Record<string, unknown>>;
  }> = [];

  const spiedRuntime: ContactsActionRuntime = {
    apply(actionApiName, mode, params) {
      applyCalls.push({ actionApiName, mode, params });
      return baseRuntime.apply(actionApiName, mode, params);
    },
  };

  const actions = createOsdkPersonPhotoActions(spiedRuntime, bridge);
  const rec = baseRuntime.view.get("Person", "p-sato")!;
  const person = {
    personId: String(rec.personId),
    displayName: String(rec.displayName),
    photoFileId: (rec.photoFileId ?? null) as string | null,
    state: String(rec.state),
  };
  return { baseRuntime, spiedRuntime, actions, applyCalls, person };
}

describe("PersonPhotoPicker (AWAI-4516 S4)", () => {
  it("picks a valid hozon.File through VALIDATE_ONLY -> VALIDATE_AND_EXECUTE and renders the avatar", async () => {
    const user = userEvent.setup();
    const bridge = createInMemoryHozonBridge([VALID_PHOTO]);
    const h = makeHarness(bridge);
    const onUpdated = vi.fn();

    render(<PersonPhotoPicker person={h.person} actions={h.actions} hozonBridge={bridge} onUpdated={onUpdated} />);

    await user.click(screen.getByRole("button", { name: "ほぞんから写真を選ぶ" }));

    const img = await screen.findByRole("img", { name: "佐藤 花子の写真" });
    expect(img).toHaveAttribute("src", TINY_PNG_DATA_URL);
    expect(img.closest("[data-avatar-state]")).toHaveAttribute("data-avatar-state", "photo");
    expect(await screen.findByText("hanako.png")).toBeInTheDocument();
    expect(h.baseRuntime.view.get("Person", "p-sato")?.photoFileId).toBe("file-avatar-1");
    expect(h.applyCalls.map((c) => `${c.actionApiName}:${c.mode}`)).toEqual([
      "update-person:VALIDATE_ONLY",
      "update-person:VALIDATE_AND_EXECUTE",
    ]);
    expect(onUpdated).toHaveBeenCalledWith("file-avatar-1");
  });

  it("renders a safe initial fallback when the avatar image errors", async () => {
    const bridge = createInMemoryHozonBridge([VALID_PHOTO]);
    const h = makeHarness(bridge, { photoFileId: "file-avatar-1" });

    const { container } = render(<PersonPhotoPicker person={h.person} actions={h.actions} hozonBridge={bridge} />);

    const img = await screen.findByRole("img", { name: "佐藤 花子の写真" });
    fireEvent.error(img);

    await waitFor(() => {
      expect(screen.queryByRole("img", { name: "佐藤 花子の写真" })).toBeNull();
      const avatar = container.querySelector(".o-avatar");
      expect(avatar).toHaveAttribute("data-avatar-state", "dangling");
      expect(avatar).toHaveTextContent("佐");
    });
  });

  it("clears the photo with photoFileId: null via VALIDATE_ONLY -> VALIDATE_AND_EXECUTE", async () => {
    const user = userEvent.setup();
    const bridge = createInMemoryHozonBridge([VALID_PHOTO]);
    const h = makeHarness(bridge, { photoFileId: "file-avatar-1" });
    const onUpdated = vi.fn();

    const { container } = render(
      <PersonPhotoPicker person={h.person} actions={h.actions} hozonBridge={bridge} onUpdated={onUpdated} />,
    );

    await screen.findByRole("img", { name: "佐藤 花子の写真" });
    await user.click(screen.getByRole("button", { name: "写真を外す" }));

    await waitFor(() => {
      expect(h.baseRuntime.view.get("Person", "p-sato")?.photoFileId).toBeNull();
      expect(screen.queryByRole("img", { name: "佐藤 花子の写真" })).toBeNull();
      const avatar = container.querySelector(".o-avatar");
      expect(avatar).toHaveAttribute("data-avatar-state", "fallback");
      expect(avatar).toHaveTextContent("佐");
    });
    expect(h.applyCalls.map((c) => `${c.actionApiName}:${c.mode}`)).toEqual([
      "update-person:VALIDATE_ONLY",
      "update-person:VALIDATE_AND_EXECUTE",
    ]);
    expect(h.applyCalls[1].params.photoFileId).toBeNull();
    expect(onUpdated).toHaveBeenCalledWith(null);
  });

  it("rejects a dangling hozon.File returned by the picker without executing update-person", async () => {
    const user = userEvent.setup();
    const bridge = createInMemoryHozonBridge([VALID_PHOTO], {
      onPick: () => ({ status: "selected", fileId: "file-dangling-404" }),
    });
    const h = makeHarness(bridge, { photoFileId: "file-avatar-1" });

    render(<PersonPhotoPicker person={h.person} actions={h.actions} hozonBridge={bridge} />);
    await screen.findByRole("img", { name: "佐藤 花子の写真" });

    await user.click(screen.getByRole("button", { name: "ほぞんから写真を選ぶ" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("選択された写真がほぞんに見つかりませんでした。");
    expect(h.applyCalls.some((c) => c.mode === "VALIDATE_AND_EXECUTE")).toBe(false);
    expect(h.baseRuntime.view.get("Person", "p-sato")?.photoFileId).toBe("file-avatar-1");
  });

  it("fails closed on unsafe photoFileId, non-image MIME, and remote/script previewUrl", async () => {
    const badFiles: HozonPhotoFile[] = [
      { fileId: "../escape", fileName: "bad.png", mimeType: "image/png", previewUrl: TINY_PNG_DATA_URL },
      { fileId: "file-pdf", fileName: "doc.pdf", mimeType: "application/pdf", previewUrl: TINY_PNG_DATA_URL },
      { fileId: "file-remote", fileName: "remote.png", mimeType: "image/png", previewUrl: "https://remote.example/pic.png" },
      { fileId: "file-js", fileName: "xss.png", mimeType: "image/png", previewUrl: "javascript:alert(1)" },
    ];
    const bridge = createInMemoryHozonBridge(badFiles);
    const h = makeHarness(bridge);

    for (const file of badFiles) {
      const res = await h.actions.setPhoto("p-sato", file.fileId);
      expect(res.ok).toBe(false);
    }
    expect(h.applyCalls.some((c) => c.mode === "VALIDATE_AND_EXECUTE")).toBe(false);
    expect(h.baseRuntime.view.get("Person", "p-sato")?.photoFileId).toBeUndefined();

    const { container } = render(
      <PersonPhotoPicker
        person={{ ...h.person, photoFileId: "file-remote" }}
        actions={h.actions}
        hozonBridge={bridge}
      />,
    );
    await waitFor(() => {
      expect(container.querySelector(".o-avatar")).toHaveAttribute("data-avatar-state", "dangling");
    });
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("renders a safe fallback for a pre-existing dangling hozon.File and allows clearing it", async () => {
    const user = userEvent.setup();
    const bridge = createInMemoryHozonBridge([VALID_PHOTO]);
    const h = makeHarness(bridge, { photoFileId: "file-avatar-1" });
    bridge.deleteFile("file-avatar-1");

    const { container } = render(<PersonPhotoPicker person={h.person} actions={h.actions} hozonBridge={bridge} />);

    await waitFor(() => {
      expect(container.querySelector(".o-avatar")).toHaveAttribute("data-avatar-state", "dangling");
    });
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("選択された写真がほぞんに見つかりません（初期表示に切り替えました）。")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "写真を外す" }));

    await waitFor(() => {
      expect(h.baseRuntime.view.get("Person", "p-sato")?.photoFileId).toBeNull();
      expect(container.querySelector(".o-avatar")).toHaveAttribute("data-avatar-state", "fallback");
    });
  });

  it("fails closed when the Hozon bridge is absent while still allowing clear of an existing reference", async () => {
    const user = userEvent.setup();
    const h = makeHarness(null, { photoFileId: "file-avatar-1" });

    const { container } = render(<PersonPhotoPicker person={h.person} actions={h.actions} hozonBridge={null} />);

    const section = container.querySelector("section.o-photo-picker");
    expect(section).toHaveAttribute("data-hozon-bridge", "absent");
    expect(screen.getByText("ほぞん（Hozon）に接続できないため、写真を選択できません。")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ほぞんから写真を選ぶ" })).toBeDisabled();
    expect(container.querySelector(".o-avatar")).toHaveAttribute("data-avatar-state", "bridge-unavailable");
    expect(screen.queryByRole("img")).toBeNull();

    const setRes = await h.actions.setPhoto("p-sato", "file-avatar-1");
    expect(setRes.ok).toBe(false);
    expect(setRes.failures[0]).toContain("HOZON_BRIDGE_UNAVAILABLE");
    expect(h.applyCalls.some((c) => c.mode === "VALIDATE_AND_EXECUTE")).toBe(false);

    const directOsdk = h.baseRuntime.run("update-person", { personId: "p-sato", photoFileId: "file-avatar-1" });
    expect(directOsdk.ok).toBe(false);
    expect(directOsdk.failures.join(";")).toMatch(/DANGLING_REFERENCE.*hozon\.File/);

    await user.click(screen.getByRole("button", { name: "写真を外す" }));
    await waitFor(() => {
      expect(h.baseRuntime.view.get("Person", "p-sato")?.photoFileId).toBeNull();
      expect(container.querySelector(".o-avatar")).toHaveAttribute("data-avatar-state", "fallback");
    });
  });

  it("handles cancelled pick, unavailable/throwing bridge, and trashed person safely", async () => {
    const user = userEvent.setup();

    const cancelBridge = createInMemoryHozonBridge([VALID_PHOTO], { onPick: () => ({ status: "cancelled" }) });
    const cancelHarness = makeHarness(cancelBridge);
    const { unmount: unmountCancel } = render(
      <PersonPhotoPicker person={cancelHarness.person} actions={cancelHarness.actions} hozonBridge={cancelBridge} />,
    );
    await user.click(screen.getByRole("button", { name: "ほぞんから写真を選ぶ" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(cancelHarness.applyCalls).toHaveLength(0);
    unmountCancel();

    const unavailableBridge = createInMemoryHozonBridge([VALID_PHOTO], {
      onPick: () => ({ status: "unavailable", reason: "not-installed" }),
    });
    const unavailableHarness = makeHarness(unavailableBridge);
    const { unmount: unmountUnavail } = render(
      <PersonPhotoPicker
        person={unavailableHarness.person}
        actions={unavailableHarness.actions}
        hozonBridge={unavailableBridge}
      />,
    );
    await user.click(screen.getByRole("button", { name: "ほぞんから写真を選ぶ" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("ほぞん（Hozon）に接続できないため、写真を設定できません。");
    expect(unavailableHarness.applyCalls).toHaveLength(0);
    unmountUnavail();

    const throwBridge = createInMemoryHozonBridge([VALID_PHOTO], {
      onPick: () => {
        throw new Error("bridge exploded");
      },
    });
    const throwHarness = makeHarness(throwBridge);
    const { unmount: unmountThrow } = render(
      <PersonPhotoPicker person={throwHarness.person} actions={throwHarness.actions} hozonBridge={throwBridge} />,
    );
    await user.click(screen.getByRole("button", { name: "ほぞんから写真を選ぶ" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("ほぞん（Hozon）に接続できないため、写真を設定できません。");
    expect(throwHarness.applyCalls).toHaveLength(0);
    unmountThrow();

    const trashedBridge = createInMemoryHozonBridge([VALID_PHOTO]);
    const trashedHarness = makeHarness(trashedBridge, { photoFileId: "file-avatar-1", state: "trashed" });
    render(
      <PersonPhotoPicker person={trashedHarness.person} actions={trashedHarness.actions} hozonBridge={trashedBridge} />,
    );
    await screen.findByRole("img", { name: "佐藤 花子の写真" });
    expect(screen.getByRole("button", { name: "ほぞんから写真を選ぶ" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "写真を外す" })).toBeDisabled();
    const clearRes = await trashedHarness.actions.clearPhoto("p-sato");
    expect(clearRes.ok).toBe(false);
    expect(clearRes.failures.join(";")).toContain("PERSON_NOT_ACTIVE");
  });
});
