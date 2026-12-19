import { Card, Heading, Stack, Status } from "@awai/ui/react";
import type { ScreenState } from "./ScreenState.tsx";

const meta = { title: "Renrakusaki/PeopleList", component: Card, parameters: { layout: "padded" } };
export default meta;
const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];
export const LightAndDark = { render: () => <div>{(["light", "dark"] as const).flatMap((theme) => states.map((state) => <div key={`${theme}-${state}`} data-awai-theme={theme}><Card><Stack><Status>{state}</Status><Heading level={2}>連絡先の一覧</Heading><p>{state === "empty" ? "連絡先はまだありません。" : state === "unknown" ? "状態を確認できません。" : "連絡先を表示します。"}</p></Stack></Card></div>))}</div> };
