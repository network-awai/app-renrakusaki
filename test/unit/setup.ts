import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";

beforeEach(() => {
  history.replaceState(null, "", "/");
});

afterEach(async () => {
  // Let pending history.back() navigations of the finished test settle before the next one starts.
  await new Promise((r) => setTimeout(r, 120));
  cleanup();
  document.querySelectorAll("dialog.kotoba-client-consent").forEach((dialog) => dialog.remove());
  localStorage.clear();
  history.replaceState(null, "", "/");
});
