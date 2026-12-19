import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@renrakusaki/osdk": resolve(import.meta.dirname, "osdk/sdk/index.ts"),
    },
  },
  test: {
    server: { deps: { inline: ["@osdk/react-components"] } },
    environment: "happy-dom",
    globals: true,
    css: true,
    include: ["test/unit/**/*.test.{ts,tsx}"],
    setupFiles: ["test/unit/setup.ts"],
    testTimeout: 20000,
  },
});
