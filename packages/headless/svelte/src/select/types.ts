import type { SelectProps as CoreSelectProps } from "@kimak/core";
import type {
  SelectItemProps as SpecItemProps,
  SelectValueProps as SpecValueProps,
} from "@kimak/spec";
import type { Snippet } from "svelte";
import type { HTMLAttributes, HTMLInputAttributes } from "svelte/elements";
import type {
  ButtonPartProps,
  LinkAttributes,
  PartProps,
  PartRef,
  PortalProps,
  PresencePartProps,
} from "../types.js";

/**
 * Props of the hidden input, passed through {@link SelectTriggerProps.hiddenInputProps}: the
 * `<input>` attributes, such as an `onchange` listener, and a `ref`. Its `type` and value belong
 * to the select, so `type`, `value`, `defaultValue`, and the `bind:` forms of them are not
 * accepted.
 */
export interface SelectHiddenInputProps extends Omit<
  HTMLInputAttributes,
  "type" | "value" | "defaultValue" | "group" | "bind:value" | "bind:group"
> {
  /** Receives the hidden input on mount and `null` on unmount. */
  ref?: PartRef<HTMLInputElement>;
}

/**
 * Props of `SelectRoot`: the select machine props (`value`, `defaultValue`, `onValueChange`,
 * `open`, `defaultOpen`, `onOpenChange`, `items`, `name`, `form`, `required`, `disabled`, …) and
 * the parts. Supports `bind:value` and `bind:open` next to `onValueChange` and `onOpenChange`.
 *
 * Keep `items` stable (a module constant, or `$state.raw`): a new array on every update counts as
 * a change of the select's props, so the parts that read it derive again each time.
 */
export interface SelectRootProps extends Omit<CoreSelectProps, "labelledBy"> {
  /** The select parts. */
  children?: Snippet;
}

/**
 * Props of `SelectTrigger`: the native `<button>` attributes, the link attributes for `as="a"`,
 * `as`, `ref`, and `hiddenInputProps`. `disabled`, `name`, `form`, and `value` are props of the
 * root: the select disables the trigger and submits through the hidden input.
 */
export interface SelectTriggerProps extends Omit<
  ButtonPartProps,
  "disabled" | "name" | "form" | "value"
> {
  /**
   * Props for the hidden native input the trigger renders after itself, such as the `onchange`
   * listener of a form library. User choices reach its `change` listeners.
   */
  hiddenInputProps?: SelectHiddenInputProps;
}

/**
 * Props of `SelectValue`: `placeholder`, the `<span>` attributes, `as`, and `ref`. Its children
 * replace the label and the placeholder.
 */
export interface SelectValueProps
  extends
    SpecValueProps,
    Omit<HTMLAttributes<HTMLSpanElement>, keyof SpecValueProps>,
    Pick<PartProps<HTMLSpanElement>, "as" | "ref"> {}

/** Props of `SelectIcon`, the decorative slot inside the trigger. */
export type SelectIconProps = PartProps<HTMLSpanElement>;

/** Props of `SelectPortal`: what to render and where. */
export type SelectPortalProps = PortalProps;

/** Props of `SelectPositioner`, the fixed-position wrapper placed next to the trigger. */
export type SelectPositionerProps = PresencePartProps<HTMLDivElement>;

/** Props of `SelectContent`, the `role="listbox"` panel inside the positioner. */
export type SelectContentProps = PresencePartProps<HTMLDivElement>;

/**
 * Props of `SelectItem`: `value`, `disabled`, `textValue`, the `<div>` attributes, and the link
 * attributes for `as="a"`.
 */
export interface SelectItemProps
  extends
    SpecItemProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SpecItemProps>,
    LinkAttributes,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/** Props of `SelectItemText`, the text of an option. */
export type SelectItemTextProps = PartProps<HTMLSpanElement>;

/** Props of `SelectItemIndicator`, the decorative mark inside the selected option. */
export type SelectItemIndicatorProps = PresencePartProps<HTMLSpanElement>;

/** Props of `SelectGroup`, the `role="group"` wrapper of related options. */
export type SelectGroupProps = PartProps<HTMLDivElement>;

/** Props of `SelectLabel`, the visible name of a group. */
export type SelectLabelProps = PartProps<HTMLDivElement>;

/** Props of `SelectSeparator`, the line between two sets of options. */
export type SelectSeparatorProps = PartProps<HTMLDivElement>;
