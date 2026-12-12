import { resetDismissStack } from "@kimak/core";
import { cleanup } from "@testing-library/svelte";
import { afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";

afterEach(() => {
  // Unmount what the test rendered, so the effects of a component that is still active (a
  // modal dialog left open) release their scroll lock and inert marks before the next test.
  cleanup();
  resetDismissStack();
  // A test file may opt into the node environment to check server rendering.
  if (typeof document === "undefined") return;
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
});
