import type { ComboboxItemData, ComboboxProps as CoreComboboxProps } from "@kimak/core";
import type { ComboboxItemProps as SpecItemProps } from "@kimak/spec";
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
import type { ComboboxItemFilter } from "./use-combobox-items.svelte.js";

/**
 * Props of the main hidden input, passed through {@link ComboboxInputProps.hiddenInputProps}:
 * the `<input>` attributes, such as an `onchange` listener, and a `ref`. Its `type` and value
 * belong to the combobox, so `type`, `value`, `defaultValue`, and the `bind:` forms of them are
 * not accepted.
 */
export interface ComboboxHiddenInputProps extends Omit<
  HTMLInputAttributes,
  "type" | "value" | "defaultValue" | "group" | "bind:value" | "bind:group"
> {
  /** Receives the hidden input on mount and `null` on unmount. */
  ref?: PartRef<HTMLInputElement>;
}

/**
 * Props of `ComboboxRoot`: the combobox machine props (`value`, `defaultValue`, `onValueChange`,
 * `inputValue`, `onInputValueChange`, `open`, `onOpenChange`, `items`, `multiple`, `name`,
 * `form`, `required`, `disabled`, …) and the parts. Supports `bind:value` (always an array),
 * `bind:inputValue`, and `bind:open` next to `onValueChange`, `onInputValueChange`, and
 * `onOpenChange`.
 *
 * The machine gets a copy of the bound array. Assign a new one (`value = [...value, "plum"]`);
 * mutating a `$state` array in place reaches it too, but a plain array that was mutated in place
 * (`value.push(…)`) changes nothing.
 */
export interface ComboboxRootProps extends Omit<CoreComboboxProps, "labelledBy" | "items"> {
  /**
   * The options with their labels, in the order of the list. With it the input shows the right
   * label before the list was ever rendered (server rendering, a default value), and a
   * `ComboboxList` with an `item` snippet renders them narrowed by the text.
   *
   * Keep the array stable (a module constant, or `$state.raw`): a new array on every update
   * counts as a change of the combobox's props, so the parts that read it derive again each time.
   */
  items?: ReadonlyArray<ComboboxItemData>;
  /** The combobox parts. */
  children?: Snippet;
}

/** Props of `ComboboxControl`, the `<div>` that wraps the input and its buttons. */
export type ComboboxControlProps = PartProps<HTMLDivElement>;

/**
 * Props of `ComboboxInput`: the native `<input>` attributes, `ref`, and `hiddenInputProps`.
 * `disabled`, `readonly`, `required`, `name`, `form`, `type`, and `value` are props of the root,
 * or the combobox's own state: the combobox disables the input and submits through the hidden
 * inputs. It renders a static element, so it has no `as`.
 */
export interface ComboboxInputProps extends Omit<
  HTMLInputAttributes,
  | "type"
  | "value"
  | "defaultValue"
  | "disabled"
  | "readonly"
  | "required"
  | "name"
  | "form"
  | "group"
  | "bind:value"
  | "bind:group"
> {
  /** Receives the visible input on mount and `null` on unmount. */
  ref?: PartRef<HTMLInputElement>;
  /**
   * Props for the hidden native input rendered after the visible one, such as the `onchange`
   * listener of a form library. User choices reach its `change` listeners. With `multiple` it is
   * the input that validates and reports; one more input per selected value carries the name.
   */
  hiddenInputProps?: ComboboxHiddenInputProps;
}

/**
 * Props of `ComboboxTrigger`: the native `<button>` attributes, `as`, and `ref`. `disabled` is a
 * prop of the root. Give it an accessible name with `aria-label`.
 */
export type ComboboxTriggerProps = Omit<ButtonPartProps, "disabled" | "name" | "form" | "value">;

/** Props of `ComboboxClear`: the native `<button>` attributes, `as`, `ref`, and `forceMount`. */
export interface ComboboxClearProps extends Omit<
  ButtonPartProps,
  "disabled" | "name" | "form" | "value"
> {
  /**
   * Keeps the button mounted, `hidden`, while there is nothing to clear.
   * @default false
   */
  forceMount?: boolean;
}

/** Props of `ComboboxPortal`: what to render and where. */
export type ComboboxPortalProps = PortalProps;

/** Props of `ComboboxPositioner`, the fixed-position wrapper placed next to the control. */
export type ComboboxPositionerProps = PresencePartProps<HTMLDivElement>;

/** Props of `ComboboxContent`, the popup surface inside the positioner. */
export type ComboboxContentProps = PresencePartProps<HTMLDivElement>;

/**
 * Renders one visible option of the list. Write it as a snippet on `ComboboxList`
 * (`{#snippet item(item, index)}`); the list keys it by `item.value`. `index` is the position
 * among the visible options.
 */
export type ComboboxItemRenderer = Snippet<[item: ComboboxItemData, index: number]>;

/**
 * Props of `ComboboxList`: the `<div>` attributes, `as`, `ref`, `filter`, and the `item`
 * snippet.
 */
export interface ComboboxListProps extends PartProps<HTMLDivElement> {
  /**
   * Renders one visible option, for the root's `items`: those that match the text of the input
   * while the combobox is filtering, all of them otherwise. Without it the list renders its
   * children as they are, and then the consumer renders the options that match.
   */
  item?: ComboboxItemRenderer;
  /**
   * Decides which options match the text, for the `item` snippet. Absent is the default matcher,
   * which finds the text anywhere in the label, ignoring case and accents
   * (`createComboboxFilter().contains`). `null` renders every option always, for `items` that
   * already come filtered from a server. Pass a stable function.
   */
  filter?: ComboboxItemFilter | null;
}

/**
 * Props of `ComboboxItem`: `value`, `disabled`, `textValue`, the `<div>` attributes, and the link
 * attributes for `as="a"`.
 */
export interface ComboboxItemProps
  extends
    SpecItemProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SpecItemProps>,
    LinkAttributes,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/** Props of `ComboboxItemText`, the text of an option. */
export type ComboboxItemTextProps = PartProps<HTMLSpanElement>;

/** Props of `ComboboxItemIndicator`, the decorative mark inside the selected option. */
export type ComboboxItemIndicatorProps = PresencePartProps<HTMLSpanElement>;

/** Props of `ComboboxEmpty`, the message shown while the list holds no items. */
export type ComboboxEmptyProps = PresencePartProps<HTMLDivElement>;

/** Props of `ComboboxGroup`, the `role="group"` wrapper of related options. */
export type ComboboxGroupProps = PartProps<HTMLDivElement>;

/** Props of `ComboboxLabel`, the visible name of a group. */
export type ComboboxLabelProps = PartProps<HTMLDivElement>;

/** Props of `ComboboxSeparator`, the line between two sets of options. */
export type ComboboxSeparatorProps = PartProps<HTMLDivElement>;
