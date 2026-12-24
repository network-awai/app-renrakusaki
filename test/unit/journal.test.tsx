// AWAI-4391: an entry saved right before Android kills the app must still be there afterwards.
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/App.js";
import { JOURNAL_KEY, openStore, SNAPSHOT_KEY } from "../../src/awai-osdk/store.js";
import { LocalOsdkEngine } from "../../src/osdk/generatedEngine.js";

afterEach(cleanup);
const WAIT = { timeout: 8000 };
const TEXT = "青木はな";
const user = userEvent.setup();

/** One device: localStorage that never reached the disk before kill(), and the native journal file. */
function device(snapshot: string | null = null) {
  const inMemory = new Map(snapshot === null ? [] : [[SNAPSHOT_KEY, snapshot]]);
  const d = {
    native: null as string | null,
    writes: 0,
    fail: "" as "" | "read" | "write",
    /** Resolves when the next write may finish. */
    hold: Promise.resolve(),
    local: { getItem: (k: string) => inMemory.get(k) ?? null, setItem: (k: string, v: string) => void inMemory.set(k, v) },
    kill: () => inMemory.clear(),
    invoke: async (command: string, args?: Record<string, unknown>) => {
      if (command === "awai_journal_read") {
        if (d.fail === "read") throw "journal-unreadable";
        return d.native;
      }
      if (command !== "awai_journal_write") throw new Error(`unknown command ${command}`);
      await d.hold;
      if (d.fail === "write") throw "journal-io-failed";
      d.writes++;
      d.native = args!.journal as string;
      return null;
    },
  };
  return d;
}
type Device = ReturnType<typeof device>;
const restart = async (d: Device) => new LocalOsdkEngine({ storageKey: JOURNAL_KEY, ...(await openStore(d.local, d.invoke))! });
async function start(d: Device, state: "empty" | "ready" | "error") {
  const engine = await restart(d);
  render(<App client={engine.createOsdkClient()} engine={engine} />);
  await waitFor(() => expect(document.querySelector(`[data-state="${state}"]`)).toBeTruthy(), WAIT);
  return engine;
}
async function save() {
  await user.click(screen.getAllByRole("button", { name: "新しい連絡先" })[0]!);
  const dialog = within(await screen.findByRole("dialog", { name: "新しい連絡先" }, WAIT));
  await user.type(dialog.getByRole("textbox"), TEXT);
  await user.click(dialog.getByRole("button", { name: "連絡先を保存する" }));
  return dialog;
}
const saved = (engine: LocalOsdkEngine) => engine.list("ContactIdentity").map((row) => row.displayName);
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), WAIT);
const snapshot = (rows: unknown) => JSON.stringify({ schema: "awai.ontology.snapshot.v1", objects: { ContactIdentity: rows } });
const OLD = snapshot({ old: { entityId: "old", displayName: "前の人" } });

describe("journal storage (AWAI-4391)", () => {
  it("gives back an entry when the app is killed right after the save was reported", async () => {
    const d = device();
    await start(d, "empty");
    await save();
    await closed();
    cleanup();
    d.kill();
    expect(saved(await restart(d))).toEqual([TEXT]);
  });

  it("reports the save only after the file is written", async () => {
    const d = device();
    const engine = await start(d, "empty");
    let finish = () => {};
    d.hold = new Promise((resolve) => (finish = resolve));
    await save();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(screen.queryByText("新しい連絡先を作成しました。")).toBeNull();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(saved(engine)).toEqual([]);
    finish();
    expect(await screen.findByText("新しい連絡先を作成しました。", {}, WAIT)).toBeInTheDocument();
    expect(d.writes).toBe(1);
  });

  it("shows a failed write, keeps the typed text and saves once on retry", async () => {
    const d = device();
    const engine = await start(d, "empty");
    d.fail = "write";
    const dialog = await save();
    expect(await dialog.findByRole("alert", {}, WAIT)).toHaveTextContent("保存できませんでした。もう一度お試しください。");
    expect(document.querySelector("#item-title")).toHaveValue(TEXT);
    expect(saved(engine)).toEqual([]);
    expect(saved(await restart(d))).toEqual([]);
    d.fail = "";
    await user.click(dialog.getAllByRole("button").find((b) => /保存|記録/.test(b.textContent ?? ""))!);
    await closed();
    expect(saved(await restart(d))).toEqual([TEXT]);
  });

  it("takes over the data of an older version once and leaves the original in place", async () => {
    const d = device(OLD);
    expect(saved(await restart(d))).toEqual(["前の人"]);
    expect(d.writes).toBe(1);
    await start(d, "ready");
    expect(d.writes).toBe(1);
    await save();
    await closed();
    expect(d.local.getItem(SNAPSHOT_KEY)).toBe(OLD);
    d.kill();
    expect(saved(await restart(d))).toEqual(["前の人", TEXT]);
  });

  it("still takes over the old data when the first write failed", async () => {
    const d = device(OLD);
    d.fail = "write";
    expect(saved(await restart(d))).toEqual(["前の人"]);
    expect(d.native).toBeNull();
    d.fail = "";
    expect(saved(await restart(d))).toEqual(["前の人"]);
    expect(d.writes).toBe(1);
    d.kill();
    expect(saved(await restart(d))).toEqual(["前の人"]);
  });

  it.each<[string, () => Device]>([
    ["a native file that cannot be read", () => Object.assign(device(), { native: '{"schema":', fail: "read" as const })],
    ["a journal with an action this app does not know", () => Object.assign(device(), { native: '{"schema":"awai.ontology-journal.v1","entries":[{"a":"other","p":{},"t":"2026-12-25T00:00:00.000Z"}]}' })],
    ["old data that cannot be read", () => device('{"schema":"awai.ontology.snapshot.v2","objects":{}}')],
  ])("says that %s could not be read and changes no copy", async (_, make) => {
    const d = make();
    const before = [d.native, d.local.getItem(SNAPSHOT_KEY)];
    const engine = await start(d, "error");
    expect(screen.getByRole("alert")).toHaveTextContent("保存内容を読めません。元のデータは保持し、上書きを停止しました。");
    const dialog = await save();
    expect(await dialog.findByRole("alert", {}, WAIT)).toHaveTextContent("保存内容を読めないため、保存していません。");
    expect(document.querySelector("#item-title")).toHaveValue(TEXT);
    expect(saved(engine)).toEqual([]);
    expect(d.writes).toBe(0);
    expect([d.native, d.local.getItem(SNAPSHOT_KEY)]).toEqual(before);
  });
});
