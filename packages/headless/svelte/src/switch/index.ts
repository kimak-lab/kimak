import SwitchRoot from "./root.svelte";
import SwitchThumb from "./thumb.svelte";

export { SwitchRoot, SwitchThumb };

/**
 * The switch parts as one namespace: `Switch.Root`, `Switch.Thumb`. The root also renders the
 * hidden input; pass its props through `hiddenInputProps`.
 */
export const Switch = {
  Root: SwitchRoot,
  Thumb: SwitchThumb,
};

export { useSwitch } from "./context.js";
export type { SwitchHiddenInputProps, SwitchRootProps, SwitchThumbProps } from "./types.js";
export { switchAnatomy } from "@kimak/spec";
