import "@osdk/react-components/styles.css";
import "@awai/ui/style.css";
import "../vendor/awai-ui/kotoba-client-consent.css";
import "./styles/renrakusaki.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import { JOURNAL_KEY, openStore, SNAPSHOT_KEY } from "./awai-osdk/store.js";
import { LocalOsdkEngine } from "./osdk/generatedEngine.js";
const root = document.getElementById("root"); if (!root) throw new Error("Missing #root mount point"); document.documentElement.classList.add("awai-ui");
const mcp = Boolean((globalThis as { __RENRAKUSAKI_MCP__?: boolean }).__RENRAKUSAKI_MCP__);
const memory = new Map<string, string>();
const storage = mcp ? {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => void memory.set(key, value),
} : globalThis.localStorage;
// On the device a save counts only once it is in the native journal file; localStorage reaches the disk seconds later (AWAI-4391).
const durable = mcp ? undefined : await openStore(globalThis.localStorage, (globalThis as { __TAURI__?: { core?: { invoke?: (command: string, args?: Record<string, unknown>) => Promise<unknown> } } }).__TAURI__?.core?.invoke);
const engine = new LocalOsdkEngine(durable ? { ...durable, storageKey: JOURNAL_KEY } : { storage, storageKey: SNAPSHOT_KEY });
const renderApp = () => createRoot(root).render(<StrictMode><App client={engine.createOsdkClient()} engine={engine} /></StrictMode>);
if (mcp) {
  type RpcMessage = { jsonrpc?: string; id?: string; method?: string; result?: unknown; error?: { message?: string } };
  const pending = new Map<string, (message: RpcMessage) => void>();
  let nextId = 1;
  window.addEventListener("message", (event) => {
    if (event.source !== window.parent) return;
    const message = event.data as RpcMessage;
    if (message?.jsonrpc === "2.0" && message.id && pending.has(message.id) && !message.method) {
      pending.get(message.id)?.(message);
      pending.delete(message.id);
    }
  });
  const rpc = (method: string, params: Record<string, unknown>) => new Promise<RpcMessage>((resolve) => {
    const id = `view-${nextId++}`;
    pending.set(id, resolve);
    window.parent.postMessage({ jsonrpc: "2.0", id, method, params }, "*");
  });
  const tool = async (name: string, args: Record<string, unknown>) => {
    const response = await rpc("tools/call", { name, arguments: args });
    const result = response.result as { isError?: boolean; structuredContent?: unknown } | undefined;
    if (response.error || !result || result.isError) throw new Error(response.error?.message ?? "mcp-tool-failed");
    return result.structuredContent as { revision: number; data: Record<string, Array<Record<string, unknown>>> };
  };
  void (async () => {
    await rpc("ui/initialize", { appInfo: { name: "network.awai.renrakusaki", version: "1" }, appCapabilities: {} });
    const first = await tool("renrakusaki_get_state", {});
    const data = first.data ?? {};
    for (const objectName of Object.keys(data)) for (const row of data[objectName] ?? []) engine.hostWrite(objectName, String(row.entityId ?? ""), row);
    let revision = first.revision;
    let saving = Promise.resolve();
    const save = () => {
      saving = saving.then(async () => {
        const next = Object.fromEntries(Object.keys(data).map((objectName) => [objectName, engine.list(objectName)]));
        const saved = await tool("renrakusaki_put_state", { expectedRevision: revision, data: next });
        revision = saved.revision;
      }).catch(() => {});
      return saving;
    };
    const originalHostRun = engine.hostRun.bind(engine);
    engine.hostRun = ((name: string, params: Readonly<Record<string, unknown>>) => {
      const result = originalHostRun(name, params);
      if (result.ok) void save().catch(() => {});
      return result;
    }) as typeof engine.hostRun;
    const originalFetch = engine.fetch.bind(engine);
    engine.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const response = await originalFetch(input, init);
      const url = new URL(input instanceof Request ? input.url : String(input));
      const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();
      if (response.ok && url.pathname.includes("/actions/") && method === "POST") {
        const body = input instanceof Request ? await input.clone().text() : typeof init?.body === "string" ? init.body : "";
        if (body.includes("VALIDATE_AND_EXECUTE")) void save();
      }
      return response;
    }) as typeof fetch;
    renderApp();
  })().catch(() => renderApp());
} else {
  renderApp();
}

