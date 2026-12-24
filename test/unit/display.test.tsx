// What the person sees: no internal state words, and a selected row that can be read in light and dark.
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/App.js";
import { LocalOsdkEngine } from "../../src/osdk/generatedEngine.js";

afterEach(cleanup);
const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const OBJECTS = { ContactIdentity: { c1: { entityId: "c1", displayName: "旅行の予定", trustLevel: 1, governanceStatus: "recorded" } } };
const engineWith = (objects: unknown) => new LocalOsdkEngine({ storageKey: "k", storage: { getItem: () => JSON.stringify({ schema: "awai.ontology.snapshot.v1", objects }), setItem: () => {} } });

describe("words on the screen", () => {
  it("shows stored entries without internal words", async () => {
    const engine = engineWith(OBJECTS);
    render(<App client={engine.createOsdkClient()} engine={engine} />);
    await waitFor(() => expect(document.querySelector('[data-state="ready"]')).toBeTruthy(), { timeout: 8000 });
    expect((await screen.findAllByText("旅行の予定"))[0]).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/ready|empty|loading|active|recorded|archived|unknown/);
  });
});

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high! + 0.05) / (low! + 0.05);
};

describe("selected entries", () => {
  const kit = read("vendor/awai-ui/awai-ui.css");
  const rules = [...read("src/styles/renrakusaki.css").matchAll(/([^{}]*aria-(?:current|selected)[^{}]*)\{([^{}]*var\(--awai-container\)[^{}]*)\}/g)];

  it.each([["light", ".awai-ui{"], ["dark", ".awai-ui[data-awai-theme=dark]{"]])("can be read in %s", (_, block) => {
    const start = kit.indexOf(block);
    expect(start).toBeGreaterThanOrEqual(0);
    const tokens = Object.fromEntries([...kit.slice(start, kit.indexOf("}", start)).matchAll(/(--awai-\w+):(#[0-9a-f]{6})/g)].map((m) => [m[1]!, m[2]!]));
    expect(rules.some((rule) => rule[1]!.includes('.renrakusakiscreen-shell .app-list button[aria-current="page"]'))).toBe(true);
    for (const [, selector, body] of rules) {
      const color = /(?:^|[;\s])color:\s*var\((--awai-\w+)\)/.exec(body!)?.[1];
      expect(color, selector).toBeDefined();
      expect(contrast(tokens[color!]!, tokens["--awai-container"]!), selector).toBeGreaterThanOrEqual(4.5);
    }
  });
});
