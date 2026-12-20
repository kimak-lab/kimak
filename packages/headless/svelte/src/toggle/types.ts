import type { ToggleProps } from "@kimak/core";
import type { ButtonPartProps } from "../types.js";

/**
 * Props of `ToggleRoot`: the toggle machine props (`pressed`, `defaultPressed`,
 * `onPressedChange`, `disabled`, …), the `<button>` attributes, the link attributes for `as="a"`,
 * `as`, and `ref`. Supports `bind:pressed` next to `onPressedChange`.
 */
export interface ToggleRootProps extends ToggleProps, Omit<ButtonPartProps, keyof ToggleProps> {}
