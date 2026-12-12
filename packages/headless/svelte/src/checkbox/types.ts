import type { CheckboxProps } from "@kimak/core";
import type { HTMLButtonAttributes, HTMLInputAttributes } from "svelte/elements";
import type { PartProps, PartRef, PresencePartProps } from "../types.js";

/**
 * Props of the hidden input, passed through {@link CheckboxRootProps.hiddenInputProps}: the
 * `<input>` attributes, such as an `onchange` listener, and a `ref`. Its `type` and checked
 * state belong to the checkbox, so `type`, `checked`, `defaultChecked`, `indeterminate`, and the
 * `bind:` forms of them are not accepted.
 */
export interface CheckboxHiddenInputProps extends Omit<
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
 * Props of `CheckboxRoot`: the checkbox machine props (`checked`, `defaultChecked`,
 * `onCheckedChange`, `name`, `value`, `form`, `required`, `disabled`, `readOnly`, `invalid`, …),
 * the `<button>` attributes, `as`, `ref`, and `hiddenInputProps`. Supports `bind:checked` next to
 * `onCheckedChange`.
 */
export interface CheckboxRootProps
  extends
    CheckboxProps,
    Omit<HTMLButtonAttributes, keyof CheckboxProps | "type">,
    Pick<PartProps<HTMLButtonElement>, "as" | "ref"> {
  /**
   * Props for the hidden native input the root renders after itself, such as an `onchange`
   * listener. User toggles reach its `change` listeners.
   */
  hiddenInputProps?: CheckboxHiddenInputProps;
}

/**
 * Props of `CheckboxIndicator`, the mark inside the root: the `<span>` attributes, `as`, `ref`,
 * and `forceMount`.
 */
export type CheckboxIndicatorProps = PresencePartProps<HTMLSpanElement>;
