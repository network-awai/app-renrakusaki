// AWAI-4687: drives the real screen with the real on-device engine.
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/App.js";
import { LocalOsdkEngine } from "../../src/osdk/generatedEngine.js";

afterEach(cleanup);
const WAIT = { timeout: 8000 };
const KEY = "contacts";
const user = userEvent.setup();

function memoryStorage(initial?: string) {
  const map = new Map<string, string>(initial === undefined ? [] : [[KEY, initial]]);
  const storage = {
    full: false,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (storage.full) throw new Error("QuotaExceededError");
      map.set(key, value);
    },
  };
  return storage;
}
async function start(storage: ReturnType<typeof memoryStorage>, state: "empty" | "ready" | "error") {
  const engine = new LocalOsdkEngine({ storage, storageKey: KEY });
  render(<App client={engine.createOsdkClient()} engine={engine} />);
  await waitFor(() => expect(document.querySelector(`[data-state="${state}"]`)).toBeTruthy(), WAIT);
  return engine;
}
async function openDialog() {
  await user.click(screen.getAllByRole("button", { name: "新しい連絡先" })[0]!);
  return screen.findByRole("dialog", { name: "新しい連絡先" }, WAIT);
}
const list = () => within(screen.getByRole("heading", { name: "連絡先一覧" }).parentElement!);
const search = () => document.querySelector<HTMLInputElement>("#app-search")!;
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), WAIT);

const UNREADABLE = [
  '{"objects":{"ContactIdentity"',
  '{"schema":"awai.ontology.snapshot.v2","objects":{}}',
  '{"schema":"awai.ontology.snapshot.v1","items":[]}',
  '{"schema":"awai.ontology.snapshot.v1","objects":{"ContactIdentity":{"c1":"text"}}}',
  "[]",
];

describe("creating a contact (AWAI-4687)", () => {
  it("stores the typed name, shows it in the list and keeps it for the next start", async () => {
    const storage = memoryStorage();
    await start(storage, "empty");
    const dialog = await openDialog();
    await user.type(within(dialog).getByRole("textbox"), "青木はな");
    await user.click(within(dialog).getByRole("button", { name: "連絡先を保存する" }));
    await closed();
    expect(await list().findByText("青木はな", {}, WAIT)).toBeInTheDocument();
    expect(search()).toHaveValue("");

    cleanup();
    await start(storage, "ready");
    expect(await list().findByText("青木はな", {}, WAIT)).toBeInTheDocument();
  });

  it("does not save an empty name", async () => {
    await start(memoryStorage(), "empty");
    const dialog = await openDialog();
    await user.type(within(dialog).getByRole("textbox"), "  ");
    expect(within(dialog).getByRole("button", { name: "連絡先を保存する" })).toBeDisabled();
  });

  it("keeps the dialog and the name when saving fails, and saves once on retry", async () => {
    const storage = memoryStorage();
    const engine = await start(storage, "empty");
    const dialog = await openDialog();
    await user.type(within(dialog).getByRole("textbox"), "青木はな");
    storage.full = true;
    await user.click(within(dialog).getByRole("button", { name: "連絡先を保存する" }));
    expect(await within(dialog).findByRole("alert", {}, WAIT)).toHaveTextContent("保存できませんでした。");
    expect(within(dialog).getByRole("textbox")).toHaveValue("青木はな");
    expect(engine.list("ContactIdentity")).toEqual([]);
    storage.full = false;
    await user.click(within(dialog).getByRole("button", { name: "連絡先を保存する" }));
    await closed();
    expect(engine.list("ContactIdentity").map((row) => row.displayName)).toEqual(["青木はな"]);
  });

  it.each(UNREADABLE)("says that stored contacts could not be read and keeps them: %s", async (stored) => {
    const storage = memoryStorage(stored);
    const engine = await start(storage, "error");
    expect(screen.getByRole("alert")).toHaveTextContent("保存内容を読めません。元のデータは保持し、上書きを停止しました。");
    expect(screen.queryByText("連絡先はまだありません。")).toBeNull();
    const dialog = await openDialog();
    await user.type(within(dialog).getByRole("textbox"), "青木はな");
    await user.click(within(dialog).getByRole("button", { name: "連絡先を保存する" }));
    expect(await within(dialog).findByRole("alert", {}, WAIT)).toHaveTextContent("保存内容を読めないため、保存していません。");
    expect(within(dialog).getByRole("textbox")).toHaveValue("青木はな");
    expect(storage.getItem(KEY)).toBe(stored);
    expect(engine.list("ContactIdentity")).toEqual([]);
  });

  it("clears a search that would hide the new contact", async () => {
    await start(memoryStorage(), "empty");
    await user.type(search(), "山田");
    const dialog = await openDialog();
    await user.type(within(dialog).getByRole("textbox"), "青木はな");
    await user.click(within(dialog).getByRole("button", { name: "連絡先を保存する" }));
    await closed();
    expect(await list().findByText("青木はな", {}, WAIT)).toBeInTheDocument();
    expect(search()).toHaveValue("");
  });
});
