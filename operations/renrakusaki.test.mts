import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { LocalOsdkEngine } from "../src/osdk/generatedEngine.ts";

const root = resolve(import.meta.dirname, "..");
const descriptor = JSON.parse(readFileSync(resolve(root, "operations/descriptor.json"), "utf8"));
const ontology = JSON.parse(readFileSync(resolve(root, "osdk/ontology.json"), "utf8"));
const metadata = JSON.parse(readFileSync(resolve(root, "osdk/ontology-metadata.json"), "utf8"));

test("Renrakusaki descriptor is generated from the app ontology catalog", () => {
  assert.equal(descriptor.appId, "network.awai.renrakusaki");
  assert.equal(descriptor.packageId, "network.awai.renrakusaki");
  assert.equal(descriptor.screen.id, "app");
  assert.equal(descriptor.operationsModule, "operations/renrakusaki.mts");
  assert.equal(descriptor.bridgeRegistration.registry, "packages/itonami-mcp-app/apps.json");
  assert.equal(descriptor.bridgeRegistration.appId, descriptor.appId);
  assert.equal(descriptor.bridgeRegistration.prefix, "renrakusaki");
  assert.deepEqual(descriptor.catalog.objects, Object.keys(ontology.ontology.objectTypes));
  assert.deepEqual(descriptor.catalog.actions, Object.keys(ontology.ontology.actionTypes));
  assert.deepEqual(descriptor.catalog.functions, []);
  assert.equal(descriptor.catalog.toolCount, 12);
  assert.equal(descriptor.operations.length, 12);
  assert.equal(descriptor.operations.filter((operation: any) => operation.readOnly).length, 6);
  assert.equal(descriptor.operations.filter((operation: any) => !operation.readOnly).length, 6);
  assert.equal(descriptor.screenTools.length, 2);
  assert.ok(descriptor.screenTools.every((operation: any) => operation.visibility?.[0] === "app"));
});

test("every operation maps to an MCP tool, AG-UI event, and A2UI component", () => {
  for (const operation of descriptor.operations) {
    const tool = descriptor.mcpTools.find((entry: any) => entry.operationId === operation.name);
    assert.ok(tool, `missing MCP tool for ${operation.name}`);
    assert.equal(tool.consentRequired, !operation.readOnly);
    assert.equal(tool.resourceUri, "ui://network.awai.renrakusaki/app");
    const agUi = descriptor.agUiMappings.find((entry: any) => entry.operationId === operation.name);
    assert.ok(agUi, `missing AG-UI mapping for ${operation.name}`);
    assert.equal(agUi.eventName, operation.readOnly ? "STATE_SNAPSHOT" : "ACTION_REQUEST");
    const a2ui = descriptor.a2UiMappings.find((entry: any) => entry.operationId === operation.name);
    assert.ok(a2ui, `missing A2UI mapping for ${operation.name}`);
    assert.equal(a2ui.componentType, operation.readOnly ? "List" : "Button");
    assert.equal(a2ui.mappingStatus, "implemented");
  }
  assert.equal(descriptor.protocolAdapters.agUi, "1.0");
  assert.equal(descriptor.protocolAdapters.a2ui, "1.0");
});

test("the operations module exposes the generated shape and consent on every write", () => {
  const source = readFileSync(resolve(root, "operations/renrakusaki.mts"), "utf8");
  assert.match(source, /export const app = descriptor\.app/);
  assert.match(source, /export const screens = \[\{ \.\.\.descriptor\.screen, html: \(\) => buildScreen\(\) \}\]/);
  assert.match(source, /export const operations = \[/);
  assert.match(source, /\.\.\.descriptor\.operations\.map/);
  assert.match(source, /export function call\(/);
  assert.match(source, /consent: \(_args: Record<string, unknown>\) => consent\[operation\.name\]/);
});

test("the screen module embeds the real app body and the MCP bridge uses app-only state tools", () => {
  const screen = readFileSync(resolve(root, "operations/screen.mts"), "utf8");
  const main = readFileSync(resolve(root, "src/main.tsx"), "utf8");
  assert.match(screen, /readFileSync\(resolve\(dist, "app\.js"\)/);
  assert.match(screen, /readFileSync\(resolve\(dist, "style\.css"\)/);
  assert.match(screen, /globalThis\.__RENRAKUSAKI_MCP__=true/);
  assert.match(main, /renrakusaki_get_state/);
  assert.match(main, /renrakusaki_put_state/);
  assert.match(main, /engine\.hostRun =/);
  assert.match(main, /body\.includes\("VALIDATE_AND_EXECUTE"\)/);
  assert.match(main, /saving = saving\.then/);
});

test("the module loads, reads objects, and writes through the generated action path", async () => {
  const mod = await import("./renrakusaki.mts");
  assert.equal(mod.app.appId, "network.awai.renrakusaki");
  assert.equal(mod.operations.length, 14);
  assert.equal(mod.operations.filter((operation: any) => !operation.readOnly).length, 7);
  assert.deepEqual(mod.screens.map((screen: any) => screen.id), ["app"]);
  assert.equal(mod.screens[0].html().includes("renrakusaki-ui"), true);
  const read = mod.call("list_contact_identity", {});
  assert.deepEqual(read.structured.ContactIdentity, []);
  const created = mod.call("create_contact_identity", {
    entityId: "contact-test",
    displayName: "Test Contact",
    isActive: true,
    trustLevel: 1,
    validationDigest: "test-digest",
    governanceStatus: "recorded",
    createdAt: new Date().toISOString(),
  });
  assert.equal(created.structured.operation, "create-contact-identity");
  assert.equal(mod.call("list_contact_identity", {}).structured.ContactIdentity[0].displayName, "Test Contact");
});

test("the generated engine preserves the catalog object type and reports action failures", () => {
  const engine = new LocalOsdkEngine({ storageKey: "network.awai.renrakusaki.test.v1" });
  assert.deepEqual(engine.list("ContactIdentity"), []);
  const unknown = engine.hostRun("not-an-action", {});
  assert.equal(unknown.ok, false);
  assert.ok(metadata.actionTypes["create-contact-identity"].operations.length === 1);
});

test("the app-only state bridge round-trips revisioned state and rejects stale writes", async () => {
  const mod = await import("./renrakusaki.mts");
  const state = mod.call("get_state", {}).structured;
  assert.equal(state.schema, "awai.shell.host.v1");
  assert.ok(Number.isSafeInteger(state.revision));
  const data = { ...state.data, ContactIdentity: [{ entityId: "contact-state", displayName: "State Contact" }] };
  const saved = mod.call("put_state", { expectedRevision: state.revision, data }).structured;
  assert.equal(saved.revision, state.revision + 1);
  assert.equal(saved.data.ContactIdentity[0].displayName, "State Contact");
  assert.throws(() => mod.call("put_state", { expectedRevision: state.revision, data }), /state-conflict/);
});
