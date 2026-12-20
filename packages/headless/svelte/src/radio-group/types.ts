import type { RadioGroupItemProps as CoreRadioGroupItemProps, RadioGroupProps } from "@kimak/core";
import type { HTMLAttributes, HTMLButtonAttributes, HTMLInputAttributes } from "svelte/elements";
import type { PartProps, PartRef, PresencePartProps } from "../types.js";

/**
 * Props of the hidden input of an item, passed through {@link RadioGroupItemProps.hiddenInputProps}:
 * the `<input>` attributes, such as an `onchange` listener, and a `ref`. Its `type` and checked
 * state belong to the radio group, so `type`, `checked`, `defaultChecked`, and the `bind:` forms
 * of them are not accepted.
 */
export interface RadioGroupHiddenInputProps extends Omit<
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
 * Props of `RadioGroupRoot`: the radio group machine props (`value`, `defaultValue`,
 * `onValueChange`, `name`, `form`, `required`, `disabled`, `readOnly`, `invalid`, `orientation`,
 * `loop`, …), the `<div>` attributes, `as`, and `ref`. Supports `bind:value` next to
 * `onValueChange`.
 */
export interface RadioGroupRootProps
  extends
    RadioGroupProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof RadioGroupProps>,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/**
 * Props of `RadioGroupItem`: `value`, `disabled`, the `<button>` attributes, `as`, `ref`, and
 * `hiddenInputProps`.
 */
export interface RadioGroupItemProps
  extends
    CoreRadioGroupItemProps,
    Omit<HTMLButtonAttributes, keyof CoreRadioGroupItemProps | "type" | "name" | "form">,
    Pick<PartProps<HTMLButtonElement>, "as" | "ref"> {
  /**
   * Props for the hidden native radio the item renders after itself, such as an `onchange`
   * listener. User checks reach its `change` listeners.
   */
  hiddenInputProps?: RadioGroupHiddenInputProps;
}

/**
 * Props of `RadioGroupIndicator`, the mark inside an item: the `<span>` attributes, `as`, `ref`,
 * and `forceMount`.
 */
export type RadioGroupIndicatorProps = PresencePartProps<HTMLSpanElement>;
