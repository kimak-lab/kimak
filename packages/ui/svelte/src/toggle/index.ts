import { ToggleRoot } from "@kimak/headless-svelte/toggle";
import ToggleComponent from "./toggle.svelte";

export { ToggleRoot };

/**
 * A two-state button with the `variant` and `size` look. Also carries the headless root as a
 * static member (`Toggle.Root`), the same component as the flat `ToggleRoot`, for a toggle
 * without the look props.
 */
export const Toggle = Object.assign(ToggleComponent, {
  Root: ToggleRoot,
});

export { useToggle, type ToggleRootProps } from "@kimak/headless-svelte/toggle";
export type { ToggleProps } from "./toggle.svelte";
export {
  toggleAttrs,
  toggleSizes,
  toggleVariants,
  type ToggleSize,
  type ToggleVariant,
} from "./toggle-attrs.js";
