import ToggleRoot from "./root.svelte";

export { ToggleRoot };

/** The toggle parts as one namespace: `Toggle.Root`. */
export const Toggle = {
  Root: ToggleRoot,
};

export { useToggle } from "./context.js";
export type { ToggleRootProps } from "./types.js";
export { toggleAnatomy } from "@kimak/spec";
