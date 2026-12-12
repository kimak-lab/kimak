import type { SwitchProps } from "@kimak/core";
import type { HTMLButtonAttributes, HTMLInputAttributes } from "svelte/elements";
import type { PartProps, PartRef } from "../types.js";

/**
 * Props of the hidden input, passed through {@link SwitchRootProps.hiddenInputProps}: the
 * `<input>` attributes, such as an `onchange` listener, and a `ref`. Its `type` and checked
 * state belong to the switch, so `type`, `checked`, `defaultChecked`, `indeterminate`, and the
 * `bind:` forms of them are not accepted.
 */
export interface SwitchHiddenInputProps extends Omit<
  HTMLInputAttributes,
  | "type"
  | "checked"
  | "defaultChecked"
  | "indeterminate"
  | "group"
  | "bind:checked"
  | "bind:indeterminate"
  | "bind:group"
> {
  /** Receives the hidden input on mount and `null` on unmount. */
  ref?: PartRef<HTMLInputElement>;
}

/**
 * Props of `SwitchRoot`: the switch machine props (`checked`, `defaultChecked`,
 * `onCheckedChange`, `name`, `value`, `form`, `required`, `disabled`, `readOnly`, `invalid`, …),
 * the `<button>` attributes, `as`, `ref`, and `hiddenInputProps`. Supports `bind:checked` next to
 * `onCheckedChange`.
 */
export interface SwitchRootProps
  extends
    SwitchProps,
    Omit<HTMLButtonAttributes, keyof SwitchProps | "type">,
    Pick<PartProps<HTMLButtonElement>, "as" | "ref"> {
  /**
   * Props for the hidden native input the root renders after itself, such as an `onchange`
   * listener. User toggles reach its `change` listeners.
   */
  hiddenInputProps?: SwitchHiddenInputProps;
}

/** Props of `SwitchThumb`, the knob inside the root: the `<span>` attributes, `as`, and `ref`. */
export type SwitchThumbProps = PartProps<HTMLSpanElement>;
