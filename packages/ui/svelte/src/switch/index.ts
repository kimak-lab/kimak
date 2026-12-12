import { SwitchRoot, SwitchThumb } from "@kimak/headless-svelte/switch";
import SwitchComponent from "./switch.svelte";

export { SwitchRoot, SwitchThumb };

/**
 * A switch in one tag: root, thumb, and hidden input, with the `size` look. Also carries the
 * headless parts as static members (`Switch.Root`, `Switch.Thumb`), the same components as the
 * flat names, for a custom layout.
 */
export const Switch = Object.assign(SwitchComponent, {
  Root: SwitchRoot,
  Thumb: SwitchThumb,
});

export { useSwitch } from "@kimak/headless-svelte/switch";
export type {
  SwitchHiddenInputProps,
  SwitchRootProps,
  SwitchThumbProps,
} from "@kimak/headless-svelte/switch";
export type { SwitchProps } from "./switch.svelte";
export { switchAttrs, switchSizes, type SwitchSize } from "./switch-attrs.js";
