import type { DropdownMenuCheckedState } from "@kimak/core";
import { defineComponent, h, inject, type PropType, type VNode } from "vue";
import { ItemCheckedKey, RadioGroupKey } from "../dropdown-menu/context.js";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  type DropdownMenuCheckboxItemProps,
  type DropdownMenuGroupProps,
  type DropdownMenuItemIndicatorProps,
  type DropdownMenuItemProps,
  type DropdownMenuLabelProps,
  type DropdownMenuRadioGroupProps,
  type DropdownMenuRadioItemProps,
  type DropdownMenuSeparatorProps,
  type DropdownMenuShortcutProps,
} from "../dropdown-menu/dropdown-menu-items.js";
import { optionalBoolean, partProps, presencePartProps } from "../part.js";
import { useContextMenuContext } from "./context.js";

// Every part checks that it is inside a context menu, so a misplaced part says so, and forwards
// to the dropdown menu part of the same role, which reads the variant from the root. A part
// declares the props of that part, so they are cast and typed the same, and passes the
// attributes on untouched: the `update:*` listener of a `v-model` reaches the dropdown menu part
// once and is emitted once.

const checkedProp = {
  // `Boolean` first, so `<ContextMenuCheckboxItem checked>` casts to `true`; `default:
  // undefined` keeps an absent `checked` from casting to `false`.
  type: [Boolean, String] as PropType<DropdownMenuCheckedState | undefined>,
  default: undefined,
};

/**
 * Props of {@link ContextMenuItem}: `id`, `disabled`, `closeOnSelect`, `textValue`, and the host
 * tag. Its default tag is `div`.
 */
export interface ContextMenuItemProps extends DropdownMenuItemProps {}

/**
 * One `role="menuitem"` action of the menu. A click, Enter, or Space on it runs your `onClick`
 * and closes the menu. Render it as a link with `as="a"` and an `href`.
 *
 * It re-renders only when it gains or loses the highlight or when its own props change.
 */
export const ContextMenuItem = defineComponent({
  name: "KimakContextMenuItem",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
    disabled: optionalBoolean,
    closeOnSelect: optionalBoolean,
    textValue: String,
  },
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode => h(DropdownMenuItem, { ...attrs, ...props }, slots);
  },
});

/**
 * Props of {@link ContextMenuCheckboxItem}: `checked`, `onCheckedChange`, `id`, `disabled`,
 * `closeOnSelect`, `textValue`, and the host tag. Supports `v-model:checked`. Its default tag is
 * `div`.
 */
export interface ContextMenuCheckboxItemProps extends DropdownMenuCheckboxItemProps {}

/**
 * One `role="menuitemcheckbox"` item. The parent owns the state: activating the item reports the
 * next state through `onCheckedChange` (or `v-model:checked`) and the item shows `checked`. It
 * keeps the menu open unless `closeOnSelect` is set. Put a `ContextMenuItemIndicator` inside to
 * show the mark.
 */
export const ContextMenuCheckboxItem = defineComponent({
  name: "KimakContextMenuCheckboxItem",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
    checked: checkedProp,
    onCheckedChange: Function as PropType<(checked: boolean) => void>,
    disabled: optionalBoolean,
    closeOnSelect: optionalBoolean,
    textValue: String,
  },
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode => h(DropdownMenuCheckboxItem, { ...attrs, ...props }, slots);
  },
});

/**
 * Props of {@link ContextMenuRadioGroup}: `value`, `onValueChange`, and the host tag. Supports
 * `v-model:value`. Its default tag is `div`.
 */
export interface ContextMenuRadioGroupProps extends DropdownMenuRadioGroupProps {}

/**
 * The `role="group"` element around radio items. The parent owns the state: the radio item whose
 * `value` equals `value` is checked, and activating another one reports its value through
 * `onValueChange` (or `v-model:value`). Name the group with a `ContextMenuLabel` inside a
 * `ContextMenuGroup`, or with `aria-label`.
 */
export const ContextMenuRadioGroup = defineComponent({
  name: "KimakContextMenuRadioGroup",
  inheritAttrs: false,
  props: {
    ...partProps,
    value: String,
    onValueChange: Function as PropType<(value: string) => void>,
  },
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode => h(DropdownMenuRadioGroup, { ...attrs, ...props }, slots);
  },
});

/**
 * Props of {@link ContextMenuRadioItem}: `value`, `id`, `disabled`, `closeOnSelect`,
 * `textValue`, and the host tag. Its default tag is `div`.
 */
export interface ContextMenuRadioItemProps extends DropdownMenuRadioItemProps {}

/**
 * One `role="menuitemradio"` item of a {@link ContextMenuRadioGroup}. It is checked while the
 * group's value equals its own `value`, and keeps the menu open when activated unless
 * `closeOnSelect` is set. Put a `ContextMenuItemIndicator` inside to show the mark.
 */
export const ContextMenuRadioItem = defineComponent({
  name: "KimakContextMenuRadioItem",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
    value: { type: String, required: true },
    disabled: optionalBoolean,
    closeOnSelect: optionalBoolean,
    textValue: String,
  },
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    if (!inject(RadioGroupKey, null)) {
      throw new Error("[kimak] ContextMenuRadioItem must be wrapped in ContextMenuRadioGroup");
    }
    return (): VNode => h(DropdownMenuRadioItem, { ...attrs, ...props }, slots);
  },
});

/** Props of {@link ContextMenuItemIndicator}. Its default tag is `span`. */
export interface ContextMenuItemIndicatorProps extends DropdownMenuItemIndicatorProps {}

/**
 * The decorative `<span aria-hidden>` mark of a checkbox item or a radio item. It is rendered
 * only while the item is checked or indeterminate, and stays mounted while it leaves until its
 * exit animation finishes. Its `data-state` follows the item's.
 */
export const ContextMenuItemIndicator = defineComponent({
  name: "KimakContextMenuItemIndicator",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    if (!inject(ItemCheckedKey, null)) {
      throw new Error(
        "[kimak] ContextMenuItemIndicator must be wrapped in ContextMenuCheckboxItem or ContextMenuRadioItem",
      );
    }
    return (): VNode =>
      h(DropdownMenuItemIndicator, { ...attrs, as: props.as, forceMount: props.forceMount }, slots);
  },
});

/** Props of {@link ContextMenuGroup}. Its default tag is `div`. */
export interface ContextMenuGroupProps extends DropdownMenuGroupProps {}

/**
 * The `role="group"` element that groups related items. It is labelled by the
 * {@link ContextMenuLabel} inside it, while one is rendered.
 */
export const ContextMenuGroup = defineComponent({
  name: "KimakContextMenuGroup",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode => h(DropdownMenuGroup, { ...attrs, as: props.as }, slots);
  },
});

/** Props of {@link ContextMenuLabel}: `id` and the host tag. Its default tag is `div`. */
export interface ContextMenuLabelProps extends DropdownMenuLabelProps {}

/**
 * The visible name of a group. Inside a {@link ContextMenuGroup} it takes the id the group
 * references, so an `id` prop is ignored there; alone it takes its own `id` or a generated one.
 * It is not an item: it cannot be highlighted or focused.
 */
export const ContextMenuLabel = defineComponent({
  name: "KimakContextMenuLabel",
  inheritAttrs: false,
  props: {
    ...partProps,
    id: String,
  },
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode => h(DropdownMenuLabel, { ...attrs, ...props }, slots);
  },
});

/** Props of {@link ContextMenuSeparator}. Its default tag is `div`. */
export interface ContextMenuSeparatorProps extends DropdownMenuSeparatorProps {}

/** The `role="separator"` line between two sets of items. */
export const ContextMenuSeparator = defineComponent({
  name: "KimakContextMenuSeparator",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode => h(DropdownMenuSeparator, { ...attrs, as: props.as }, slots);
  },
});

/** Props of {@link ContextMenuShortcut}. Its default tag is `span`. */
export interface ContextMenuShortcutProps extends DropdownMenuShortcutProps {}

/**
 * The `<span>` that shows the keyboard shortcut of the item it is in, such as `⌘K`. It is
 * decorative text: the menu does not bind the shortcut.
 */
export const ContextMenuShortcut = defineComponent({
  name: "KimakContextMenuShortcut",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    useContextMenuContext();
    return (): VNode => h(DropdownMenuShortcut, { ...attrs, as: props.as }, slots);
  },
});
