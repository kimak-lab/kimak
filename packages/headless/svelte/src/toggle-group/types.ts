import type {
  ToggleGroupItemProps as CoreToggleGroupItemProps,
  ToggleGroupProps,
} from "@kimak/core";
import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
import type { PartProps } from "../types.js";

/**
 * Props of `ToggleGroupRoot`: the toggle group machine props (`multiple`, `value`,
 * `defaultValue`, `onValueChange`, `disabled`, `orientation`, `loop`, …), the `<div>`
 * attributes, `as`, and `ref`. Supports `bind:value` next to `onValueChange`.
 */
export interface ToggleGroupRootProps
  extends
    ToggleGroupProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof ToggleGroupProps>,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/**
 * Props of `ToggleGroupItem`: `value`, `disabled`, the `<button>` attributes, `as`, and `ref`.
 */
export interface ToggleGroupItemProps
  extends
    CoreToggleGroupItemProps,
    Omit<HTMLButtonAttributes, keyof CoreToggleGroupItemProps | "type">,
    Pick<PartProps<HTMLButtonElement>, "as" | "ref"> {}
