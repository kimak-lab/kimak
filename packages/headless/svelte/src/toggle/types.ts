import type { ToggleProps } from "@kimak/core";
import type { HTMLButtonAttributes } from "svelte/elements";
import type { PartProps } from "../types.js";

/**
 * Props of `ToggleRoot`: the toggle machine props (`pressed`, `defaultPressed`,
 * `onPressedChange`, `disabled`, …), the `<button>` attributes, `as`, and `ref`. Supports
 * `bind:pressed` next to `onPressedChange`.
 */
export interface ToggleRootProps
  extends
    ToggleProps,
    Omit<HTMLButtonAttributes, keyof ToggleProps | "type">,
    Pick<PartProps<HTMLButtonElement>, "as" | "ref"> {}
