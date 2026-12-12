import { SwitchRoot, SwitchThumb } from "./switch.js";

export {
  SwitchRoot,
  SwitchThumb,
  useSwitch,
  type SwitchHiddenInputProps,
  type SwitchRootProps,
  type SwitchThumbProps,
} from "./switch.js";
export { switchAnatomy } from "@kimak/spec";

/**
 * The switch parts as one namespace: `Switch.Root`, `Switch.Thumb`. The root also renders the
 * hidden input; pass its props through `hiddenInputProps`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references
 * that Server Components can render too. The flat names (`SwitchRoot`) are the same
 * components.
 */
export const Switch = {
  Root: SwitchRoot,
  Thumb: SwitchThumb,
};
