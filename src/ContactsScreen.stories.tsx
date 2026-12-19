import type { ScreenState } from "./components/ScreenState.tsx";
import { ContactsScreen } from "./ContactsScreen.tsx";

const meta = {
  title: "Renrakusaki/ContactsScreen",
  component: ContactsScreen,
  parameters: { layout: "fullscreen" },
};

export default meta;

const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];

export const LightAndDark = {
  render: () => (
    <div>
      {(["light", "dark"] as const).flatMap((theme) =>
        states.map((state) => (
          <div key={`${theme}-${state}`} data-awai-theme={theme} data-state={state}>
            <ContactsScreen forcedState={state} />
          </div>
        )),
      )}
    </div>
  ),
};
