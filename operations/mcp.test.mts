import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";

const root = resolve(import.meta.dirname, "..");
const descriptor = JSON.parse(readFileSync(resolve(root, "operations/descriptor.json"), "utf8"));

test("the MCP screen and tools expose the app package and consent-gated writes", () => {
  assert.equal(descriptor.screen.id, "app");
  assert.equal(descriptor.mcpTools.length, 12);
  assert.ok(descriptor.mcpTools.every((tool: any) => tool.resourceUri === "ui://network.awai.renrakusaki/app"));
  assert.ok(descriptor.mcpTools.filter((tool: any) => !tool.readOnly).every((tool: any) => tool.consentRequired));
  assert.equal(descriptor.bridgeRegistration.appId, "network.awai.renrakusaki");
  assert.equal(descriptor.bridgeRegistration.prefix, "renrakusaki");
  assert.equal(descriptor.bridgeRegistration.registry, "packages/itonami-mcp-app/apps.json");
});
