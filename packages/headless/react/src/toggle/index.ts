import { ToggleRoot } from "./toggle.js";

export { ToggleRoot, useToggle, type ToggleRootProps } from "./toggle.js";
export { toggleAnatomy } from "@kimak/spec";

/**
 * The toggle parts as one namespace: `Toggle.Root`.
 *
 * Assembled here, outside the `"use client"` module, so the member is a client reference that
 * Server Components can render too. The flat name (`ToggleRoot`) is the same component.
 */
export const Toggle = {
  Root: ToggleRoot,
};
