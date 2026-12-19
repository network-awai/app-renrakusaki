import { ScreenStateView, type ScreenState } from "./ScreenState.tsx";
const meta = { title: "Renrakusaki/ScreenState", component: ScreenStateView, parameters: { layout: "padded" } };
export default meta;
const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];
export const LightAndDark = { render: () => <div>{(["light", "dark"] as const).flatMap((theme) => states.map((state) => <div key={`${theme}-${state}`} data-awai-theme={theme}><ScreenStateView state={state} /></div>))}</div> };
