import { afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";

afterEach(() => {
  // A test file may opt into the node environment to check server rendering.
  if (typeof document === "undefined") return;
  document.body.innerHTML = "";
});
