import "@osdk/react-components/styles.css";
import "@awai/ui/style.css";
import "../vendor/awai-ui/kotoba-client-consent.css";
import "./styles/renrakusaki.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { createAwaiShell } from "./osdk/awaiShell.ts";
import { createRenrakusakiRuntime, provisionSystemGroups, seedSample } from "./osdk/renrakusakiRuntime.ts";

const runtime = createRenrakusakiRuntime(localStorage);
provisionSystemGroups(runtime);
const client = runtime.engine.createOsdkClient();
const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Missing #root mount point");
const shell = createAwaiShell();
if (shell.native) document.documentElement.classList.add("awai-native-host");

createRoot(rootEl).render(
  <StrictMode>
    <App
      client={client}
      services={{
        content: runtime.content,
        shell,
        seedSample: () => {
          seedSample(runtime);
          location.reload();
        },
        now: () => new Date(),
        newId: (prefix) => `${prefix}-${crypto.randomUUID()}`,
        prefs: {
          get: (k) => localStorage.getItem(k),
          set: (k, v) => (v ? localStorage.setItem(k, v) : localStorage.removeItem(k)),
        },
      }}
    />
  </StrictMode>,
);
