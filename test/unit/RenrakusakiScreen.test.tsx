import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RenrakusakiScreen, type ScreenState } from "../../src/RenrakusakiScreen.js";
afterEach(cleanup);
const labels: Record<ScreenState, string> = { loading: "連絡先を読み込んでいます。", empty: "連絡先はまだありません。", denied: "連絡先を表示できません。", error: "連絡先を読み込めませんでした。", stale: "連絡先が古い可能性があります。", unknown: "連絡先の状態を確認できません。" };
describe("RenrakusakiScreen states", () => { it.each(Object.entries(labels) as Array<[ScreenState, string]>)("renders %s distinctly", (state, label) => { render(<RenrakusakiScreen forcedState={state} />); expect(screen.getByRole("heading", { name: label })).toBeTruthy(); expect(document.querySelector(`[data-state="${state}"]`)).toBeTruthy(); expect(screen.queryByText(state)).toBeNull(); }); it("has a retry control for error", () => { render(<RenrakusakiScreen forcedState="error" />); expect(screen.getByRole("button", { name: "再読み込み" })).toBeTruthy(); }); });

