import { RenrakusakiScreen, type ScreenState } from "./RenrakusakiScreen.js";
const meta = { title: "連絡先/RenrakusakiScreen", component: RenrakusakiScreen, args: { forcedState: "empty" as ScreenState }, parameters: { layout: "fullscreen" } };
export default meta;
const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];
export const LightAndDark = { render: () => <div>{(["light", "dark"] as const).flatMap((theme) => states.map((state) => <div key={`${theme}-${state}`} data-awai-theme={theme} data-state={state}><RenrakusakiScreen forcedState={state} /></div>))}</div> };

