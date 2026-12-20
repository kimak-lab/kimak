"use client";

import type { ReactNode } from "react";
import { mergeProps } from "@kimak/headless-react";
import {
  SelectContent as SelectContentPart,
  SelectGroup,
  SelectIcon,
  SelectItem as SelectItemPart,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectPositioner,
  SelectRoot,
  SelectSeparator,
  SelectTrigger as SelectTriggerPart,
  SelectValue,
  type SelectContentProps as SelectContentPartProps,
  type SelectItemProps as SelectItemPartProps,
  type SelectPositionerProps,
  type SelectRootProps,
  type SelectTriggerProps as SelectTriggerPartProps,
} from "@kimak/headless-react/select";
import { selectTriggerAttrs, type SelectSize } from "./select-attrs.js";

/** Props of {@link Select}: the select machine props (`value`, `onValueChange`, `items`, `name`, …) and the parts. */
export type SelectProps = SelectRootProps;

/**
 * The select root: runs the machine and provides it to `SelectTrigger`, `SelectContent`, and the
 * other parts. Renders no DOM. Inside a `Field` it is the field's control.
 *
 * The parts are also available as static members (`Select.Trigger`, `Select.Content`, …) for
 * client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Select name="fruit" items={fruits}>
 *   <SelectTrigger aria-label="Fruit">
 *     <SelectValue placeholder="Pick a fruit" />
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectItem value="apple">Apple</SelectItem>
 *     <SelectItem value="plum">Plum</SelectItem>
 *   </SelectContent>
 * </Select>
 * ```
 */
export function Select(props: SelectProps) {
  return <SelectRoot {...props} />;
}

/** Props of {@link SelectTrigger}: the headless trigger props plus the look props. */
export interface SelectTriggerProps extends SelectTriggerPartProps {
  /**
   * The size, written as `data-size`; the heights match the Input sizes. A `data-size`
   * attribute passed directly wins.
   *
   * @default "md"
   */
  size?: SelectSize;
  /**
   * An icon for the slot after the children, such as your own chevron. It replaces the chevron
   * the recipe draws while the slot is empty. Omit it to keep the drawn chevron.
   */
  icon?: ReactNode;
}

/**
 * The button that shows the chosen option and opens the list, with the chevron: the headless
 * trigger with an icon slot after its children, which the recipe draws as a chevron while it is
 * empty. Pass `icon` to put your own icon there.
 * Attributes and the `ref` go to the button; `hiddenInputProps` reaches the hidden input. Name
 * it with a `<label for>`, a `FieldLabel`, or `aria-label`: its content is the value, not its
 * name.
 */
export function SelectTrigger({ size, icon, children, ...props }: SelectTriggerProps) {
  return (
    <SelectTriggerPart {...mergeProps(selectTriggerAttrs({ size }), props)}>
      {children}
      <SelectIcon>{icon}</SelectIcon>
    </SelectTriggerPart>
  );
}

/** Props of {@link SelectContent}: the headless content props plus the bundled parts' options. */
export interface SelectContentProps extends SelectContentPartProps {
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the positioner `<div>` that wraps the content. */
  positionerProps?: Omit<SelectPositionerProps, "forceMount">;
}

/**
 * The list with its plumbing: a portal, the positioner, and the `role="listbox"` content in one
 * part. Props other than the ones listed go to the content. The list is at least as wide as the
 * trigger and scrolls when it is taller than the space the positioner measured.
 */
export function SelectContent({
  container,
  positionerProps,
  forceMount,
  ...props
}: SelectContentProps) {
  return (
    <SelectPortal container={container}>
      <SelectPositioner forceMount={forceMount} {...positionerProps}>
        <SelectContentPart forceMount={forceMount} {...props} />
      </SelectPositioner>
    </SelectPortal>
  );
}

/** Props of {@link SelectItem}: the headless item props. */
export type SelectItemProps = SelectItemPartProps;

/**
 * One option of the list, with its text and its mark: the headless item with its children
 * wrapped in a `SelectItemText`, followed by an empty `SelectItemIndicator`, which the recipe
 * draws as a check inside the selected option. A click, Enter, or Space on it selects its `value`
 * and closes the list.
 *
 * @example
 * ```tsx
 * <SelectItem value="apple">Apple</SelectItem>
 * ```
 */
export function SelectItem({ children, ...props }: SelectItemProps) {
  return (
    <SelectItemPart {...props}>
      <SelectItemText>{children}</SelectItemText>
      <SelectItemIndicator />
    </SelectItemPart>
  );
}

/** The headless root. Same as `SelectRoot`. */
Select.Root = SelectRoot;
/** The trigger with its chevron. Same as {@link SelectTrigger}. */
Select.Trigger = SelectTrigger;
/** The value inside the trigger. Same as `SelectValue`. */
Select.Value = SelectValue;
/** The portalled, positioned list. Same as {@link SelectContent}. */
Select.Content = SelectContent;
/** A group of options. Same as `SelectGroup`. */
Select.Group = SelectGroup;
/** The name of a group. Same as `SelectLabel`. */
Select.Label = SelectLabel;
/** An option with its text and its mark. Same as {@link SelectItem}. */
Select.Item = SelectItem;
/** The line between two sets of options. Same as `SelectSeparator`. */
Select.Separator = SelectSeparator;
