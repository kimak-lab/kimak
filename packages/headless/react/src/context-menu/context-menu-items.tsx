"use client";

import { useContext } from "react";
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
import {
  DropdownMenuItemContext,
  DropdownMenuRadioGroupContext,
} from "../dropdown-menu/context.js";
import { useContextMenuService } from "./context.js";

// Every part checks that it is inside a context menu, so a misplaced part says so, and forwards
// to the dropdown menu part of the same role, which reads the variant from the root.

/**
 * Props of {@link ContextMenuItem}: `disabled`, `closeOnSelect`, `textValue`, the native `<div>`
 * attributes, and `render`.
 */
export type ContextMenuItemProps = DropdownMenuItemProps;

/**
 * Renders one `role="menuitem"` action of the menu. A click, Enter, or Space on it runs your
 * `onClick` and closes the menu. Render it as a link with `render={<a href="…" />}`.
 *
 * It re-renders only when it gains or loses the highlight or when its own props change.
 */
export function ContextMenuItem(props: ContextMenuItemProps) {
  useContextMenuService();
  return <DropdownMenuItem {...props} />;
}

/**
 * Props of {@link ContextMenuCheckboxItem}: `checked`, `onCheckedChange`, `disabled`,
 * `closeOnSelect`, `textValue`, the native `<div>` attributes, and `render`.
 */
export type ContextMenuCheckboxItemProps = DropdownMenuCheckboxItemProps;

/**
 * Renders one `role="menuitemcheckbox"` item. The parent owns the state: activating the item
 * reports the next state through `onCheckedChange` and the item shows `checked`. It keeps the
 * menu open unless `closeOnSelect` is set. Put a `ContextMenuItemIndicator` inside to show the
 * mark.
 */
export function ContextMenuCheckboxItem(props: ContextMenuCheckboxItemProps) {
  useContextMenuService();
  return <DropdownMenuCheckboxItem {...props} />;
}

/**
 * Props of {@link ContextMenuRadioGroup}: `value`, `onValueChange`, the native `<div>`
 * attributes, and `render`.
 */
export type ContextMenuRadioGroupProps = DropdownMenuRadioGroupProps;

/**
 * Renders the `role="group"` `<div>` around radio items. The parent owns the state: the radio
 * item whose `value` equals `value` is checked, and activating another one reports its value
 * through `onValueChange`. Name the group with a `ContextMenuLabel` inside a `ContextMenuGroup`,
 * or with `aria-label`.
 */
export function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps) {
  useContextMenuService();
  return <DropdownMenuRadioGroup {...props} />;
}

/**
 * Props of {@link ContextMenuRadioItem}: `value`, `disabled`, `closeOnSelect`, `textValue`, the
 * native `<div>` attributes, and `render`.
 */
export type ContextMenuRadioItemProps = DropdownMenuRadioItemProps;

/**
 * Renders one `role="menuitemradio"` item of a {@link ContextMenuRadioGroup}. It is checked
 * while the group's value equals its own `value`, and keeps the menu open when activated unless
 * `closeOnSelect` is set. Put a `ContextMenuItemIndicator` inside to show the mark.
 */
export function ContextMenuRadioItem(props: ContextMenuRadioItemProps) {
  useContextMenuService();
  if (!useContext(DropdownMenuRadioGroupContext)) {
    throw new Error("[kimak] ContextMenuRadioItem must be wrapped in ContextMenuRadioGroup");
  }
  return <DropdownMenuRadioItem {...props} />;
}

/** Props of {@link ContextMenuItemIndicator}: the native `<span>` attributes, `render`, and `forceMount`. */
export type ContextMenuItemIndicatorProps = DropdownMenuItemIndicatorProps;

/**
 * Renders the decorative `<span aria-hidden>` mark of a checkbox item or a radio item. It is
 * rendered only while the item is checked or indeterminate, and stays mounted while it leaves
 * until its exit animation finishes. Its `data-state` follows the item's.
 */
export function ContextMenuItemIndicator(props: ContextMenuItemIndicatorProps) {
  useContextMenuService();
  if (!useContext(DropdownMenuItemContext)) {
    throw new Error(
      "[kimak] ContextMenuItemIndicator must be wrapped in ContextMenuCheckboxItem or ContextMenuRadioItem",
    );
  }
  return <DropdownMenuItemIndicator {...props} />;
}

/** Props of {@link ContextMenuGroup}: the native `<div>` attributes and `render`. */
export type ContextMenuGroupProps = DropdownMenuGroupProps;

/**
 * Renders the `role="group"` `<div>` that groups related items. It is labelled by the
 * {@link ContextMenuLabel} inside it, while one is rendered.
 */
export function ContextMenuGroup(props: ContextMenuGroupProps) {
  useContextMenuService();
  return <DropdownMenuGroup {...props} />;
}

/** Props of {@link ContextMenuLabel}: the native `<div>` attributes and `render`. */
export type ContextMenuLabelProps = DropdownMenuLabelProps;

/**
 * Renders the visible name of a group. Inside a {@link ContextMenuGroup} it takes the id the
 * group references, so an `id` prop is ignored there. It is not an item: it cannot be
 * highlighted or focused.
 */
export function ContextMenuLabel(props: ContextMenuLabelProps) {
  useContextMenuService();
  return <DropdownMenuLabel {...props} />;
}

/** Props of {@link ContextMenuSeparator}: the native `<div>` attributes and `render`. */
export type ContextMenuSeparatorProps = DropdownMenuSeparatorProps;

/** Renders the `role="separator"` line between two sets of items. */
export function ContextMenuSeparator(props: ContextMenuSeparatorProps) {
  useContextMenuService();
  return <DropdownMenuSeparator {...props} />;
}

/** Props of {@link ContextMenuShortcut}: the native `<span>` attributes and `render`. */
export type ContextMenuShortcutProps = DropdownMenuShortcutProps;

/**
 * Renders the `<span>` that shows the keyboard shortcut of the item it is in, such as `⌘K`. It
 * is decorative text: the menu does not bind the shortcut.
 */
export function ContextMenuShortcut(props: ContextMenuShortcutProps) {
  useContextMenuService();
  return <DropdownMenuShortcut {...props} />;
}
