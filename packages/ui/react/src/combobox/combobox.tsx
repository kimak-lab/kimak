"use client";

import { mergeProps } from "@kimak/headless-react";
import {
  ComboboxClear,
  ComboboxContent as ComboboxContentPart,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput as ComboboxInputPart,
  ComboboxItem as ComboboxItemPart,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxRoot,
  ComboboxSeparator,
  ComboboxTrigger,
  type ComboboxContentProps as ComboboxContentPartProps,
  type ComboboxControlProps,
  type ComboboxInputProps as ComboboxInputPartProps,
  type ComboboxItemProps as ComboboxItemPartProps,
  type ComboboxPositionerProps,
  type ComboboxRootProps,
} from "@kimak/headless-react/combobox";
import { comboboxControlAttrs, type ComboboxSize } from "./combobox-attrs.js";

/**
 * Props of {@link Combobox}: the combobox machine props (`value`, `onValueChange`, `inputValue`,
 * `items`, `multiple`, `name`, …) and the parts.
 */
export type ComboboxProps = ComboboxRootProps;

/**
 * The combobox root: runs the machine and provides it to `ComboboxInput`, `ComboboxContent`, and
 * the other parts. Renders no DOM. Inside a `Field` it is the field's control.
 *
 * The component does not filter. With `items` here and an item renderer in `ComboboxList` it
 * renders the options that match the text; otherwise render them yourself.
 *
 * The parts are also available as static members (`Combobox.Input`, `Combobox.Content`, …) for
 * client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Combobox items={fruits} name="fruit">
 *   <ComboboxInput placeholder="Search fruit…" aria-label="Fruit" />
 *   <ComboboxContent>
 *     <ComboboxEmpty>No results.</ComboboxEmpty>
 *     <ComboboxList aria-label="Fruits">
 *       {(fruit) => (
 *         <ComboboxItem key={fruit.value} value={fruit.value}>
 *           {fruit.label}
 *         </ComboboxItem>
 *       )}
 *     </ComboboxList>
 *   </ComboboxContent>
 * </Combobox>
 * ```
 */
export function Combobox(props: ComboboxProps) {
  return <ComboboxRoot {...props} />;
}

/**
 * Props of {@link ComboboxInput}: the native `<input>` attributes, `render`, `hiddenInputProps`,
 * and the look and bundling props. The native numeric `size` attribute is replaced by the look
 * prop; set a width in CSS instead.
 */
export interface ComboboxInputProps extends Omit<ComboboxInputPartProps, "size"> {
  /**
   * The size of the control, written as `data-size` on it; the heights match the Input sizes.
   * A `data-size` passed in `controlProps` wins.
   *
   * @default "md"
   */
  size?: ComboboxSize;
  /**
   * Renders the trigger button, the chevron that opens the list.
   *
   * @default true
   */
  showTrigger?: boolean;
  /**
   * Renders the clear button, a cross that shows while there is something to clear.
   *
   * @default false
   */
  showClear?: boolean;
  /**
   * The accessible name of the trigger button.
   *
   * @default "Toggle options"
   */
  triggerLabel?: string;
  /**
   * The accessible name of the clear button.
   *
   * @default "Clear"
   */
  clearLabel?: string;
  /** Attributes and `render` for the control `<div>` that wraps the input and its buttons. */
  controlProps?: ComboboxControlProps;
}

/**
 * The whole text control: the control `<div>` with the input, the clear button, and the trigger
 * button in it, and the hidden inputs that submit the value. `<ComboboxInput placeholder="Search…" />`
 * is all it takes. The recipe draws the chevron and the cross while the buttons are empty.
 *
 * Attributes and the `ref` go to the `<input>`; `controlProps` reaches the wrapper and
 * `hiddenInputProps` the hidden input. Name the input with a `<label for>`, a `FieldLabel`, or
 * `aria-label`: a placeholder is not a name.
 */
export function ComboboxInput({
  size,
  showTrigger = true,
  showClear = false,
  triggerLabel = "Toggle options",
  clearLabel = "Clear",
  controlProps,
  ...props
}: ComboboxInputProps) {
  return (
    <ComboboxControl {...mergeProps(comboboxControlAttrs({ size }), controlProps)}>
      <ComboboxInputPart {...props} />
      {showClear ? <ComboboxClear aria-label={clearLabel} /> : null}
      {showTrigger ? <ComboboxTrigger aria-label={triggerLabel} /> : null}
    </ComboboxControl>
  );
}

/** Props of {@link ComboboxContent}: the headless content props plus the bundled parts' options. */
export interface ComboboxContentProps extends ComboboxContentPartProps {
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the positioner `<div>` that wraps the content. */
  positionerProps?: Omit<ComboboxPositionerProps, "forceMount">;
}

/**
 * The popup with its plumbing: a portal, the positioner, and the content in one part. Put a
 * `ComboboxEmpty` and a `ComboboxList` in it. Props other than the ones listed go to the
 * content. The popup is at least as wide as the control and as tall as the space allows; the
 * list scrolls.
 */
export function ComboboxContent({
  container,
  positionerProps,
  forceMount,
  ...props
}: ComboboxContentProps) {
  return (
    <ComboboxPortal container={container}>
      <ComboboxPositioner forceMount={forceMount} {...positionerProps}>
        <ComboboxContentPart forceMount={forceMount} {...props} />
      </ComboboxPositioner>
    </ComboboxPortal>
  );
}

/** Props of {@link ComboboxItem}: the headless item props. */
export type ComboboxItemProps = ComboboxItemPartProps;

/**
 * One option of the list, with its text and its mark: the headless item with its children
 * wrapped in a `ComboboxItemText`, followed by an empty `ComboboxItemIndicator`, which the
 * recipe draws as a check inside the selected option. A click on it, or Enter while it is
 * highlighted, chooses its `value`.
 *
 * @example
 * ```tsx
 * <ComboboxItem value="apple">Apple</ComboboxItem>
 * ```
 */
export function ComboboxItem({ children, ...props }: ComboboxItemProps) {
  return (
    <ComboboxItemPart {...props}>
      <ComboboxItemText>{children}</ComboboxItemText>
      <ComboboxItemIndicator />
    </ComboboxItemPart>
  );
}

/** The headless root. Same as `ComboboxRoot`. */
Combobox.Root = ComboboxRoot;
/** The whole text control. Same as {@link ComboboxInput}. */
Combobox.Input = ComboboxInput;
/** The portalled, positioned popup. Same as {@link ComboboxContent}. */
Combobox.Content = ComboboxContent;
/** The listbox, with the item renderer. Same as `ComboboxList`. */
Combobox.List = ComboboxList;
/** An option with its text and its mark. Same as {@link ComboboxItem}. */
Combobox.Item = ComboboxItem;
/** The message shown while nothing matches. Same as `ComboboxEmpty`. */
Combobox.Empty = ComboboxEmpty;
/** A group of options. Same as `ComboboxGroup`. */
Combobox.Group = ComboboxGroup;
/** The name of a group. Same as `ComboboxLabel`. */
Combobox.Label = ComboboxLabel;
/** The line between two sets of options. Same as `ComboboxSeparator`. */
Combobox.Separator = ComboboxSeparator;
