import { resetDismissStack } from "@kimak/core";
import { afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";

afterEach(() => {
  resetDismissStack();
  // A test file may opt into the node environment to check server rendering.
  if (typeof document === "undefined") return;
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
});
