import type { ContextMenuProps as CoreContextMenuProps } from "@kimak/core";
import type { Snippet } from "svelte";
import type {
  DropdownMenuCheckboxItemProps,
  DropdownMenuContentProps,
  DropdownMenuGroupProps,
  DropdownMenuItemIndicatorProps,
  DropdownMenuItemProps,
  DropdownMenuLabelProps,
  DropdownMenuPortalProps,
  DropdownMenuPositionerProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRadioItemProps,
  DropdownMenuSeparatorProps,
  DropdownMenuShortcutProps,
  DropdownMenuSubContentProps,
  DropdownMenuSubPositionerProps,
  DropdownMenuSubProps,
  DropdownMenuSubTriggerProps,
} from "../dropdown-menu/types.js";
import type { PartProps } from "../types.js";

/**
 * Props of `ContextMenuRoot`: the context menu machine props (`modal`, `onOpenChange`, …) and
 * the parts. There is no `open`: the menu opens at a point, which a boolean cannot say, so
 * there is no `bind:open` either; use `onOpenChange`, or `useContextMenu().setOpen`.
 */
export interface ContextMenuRootProps extends CoreContextMenuProps {
  /** The area and the menu parts. */
  children?: Snippet;
}

/** Props of `ContextMenuTrigger`: `disabled`, the native `<div>` attributes, `as`, and `ref`. */
export interface ContextMenuTriggerProps extends PartProps<HTMLDivElement> {
  /**
   * The area does not open the menu, and the browser's own context menu opens instead.
   * @default false
   */
  disabled?: boolean;
}

/** Props of `ContextMenuPortal`: what to render and where. */
export type ContextMenuPortalProps = DropdownMenuPortalProps;

/** Props of `ContextMenuPositioner`, the fixed-position wrapper placed at the point the menu opened at. */
export type ContextMenuPositionerProps = DropdownMenuPositionerProps;

/** Props of `ContextMenuContent`, the `role="menu"` panel inside the positioner. */
export type ContextMenuContentProps = DropdownMenuContentProps;

/**
 * Props of `ContextMenuItem`: `disabled`, `closeOnSelect`, `textValue`, the `<div>` attributes,
 * and the link attributes for `as="a"`.
 */
export type ContextMenuItemProps = DropdownMenuItemProps;

/**
 * Props of `ContextMenuCheckboxItem`: `checked`, `onCheckedChange`, `disabled`, `closeOnSelect`,
 * `textValue`, the `<div>` attributes, and the link attributes for `as="a"`. Supports
 * `bind:checked` next to `onCheckedChange`.
 */
export type ContextMenuCheckboxItemProps = DropdownMenuCheckboxItemProps;

/**
 * Props of `ContextMenuRadioGroup`: `value`, `onValueChange`, the `<div>` attributes, `as`, and
 * `ref`. Supports `bind:value` next to `onValueChange`.
 */
export type ContextMenuRadioGroupProps = DropdownMenuRadioGroupProps;

/**
 * Props of `ContextMenuRadioItem`: `value`, `disabled`, `closeOnSelect`, `textValue`, the
 * `<div>` attributes, and the link attributes for `as="a"`.
 */
export type ContextMenuRadioItemProps = DropdownMenuRadioItemProps;

/** Props of `ContextMenuItemIndicator`, the decorative mark inside a checked item. */
export type ContextMenuItemIndicatorProps = DropdownMenuItemIndicatorProps;

/** Props of `ContextMenuGroup`, the `role="group"` wrapper of related items. */
export type ContextMenuGroupProps = DropdownMenuGroupProps;

/** Props of `ContextMenuLabel`, the visible name of a group. */
export type ContextMenuLabelProps = DropdownMenuLabelProps;

/** Props of `ContextMenuSeparator`, the line between two sets of items. */
export type ContextMenuSeparatorProps = DropdownMenuSeparatorProps;

/** Props of `ContextMenuShortcut`, the keyboard shortcut text of an item. */
export type ContextMenuShortcutProps = DropdownMenuShortcutProps;

/**
 * Props of `ContextMenuSub`: the machine props of a submenu (`open`, `defaultOpen`,
 * `onOpenChange`, `sideOffset`, `alignOffset`, `collisionPadding`, `loopFocus`). Supports
 * `bind:open` next to `onOpenChange`.
 */
export type ContextMenuSubProps = DropdownMenuSubProps;

/**
 * Props of `ContextMenuSubTrigger`: `disabled`, `textValue`, the `<div>` attributes, and the
 * link attributes for `as="a"`.
 */
export type ContextMenuSubTriggerProps = DropdownMenuSubTriggerProps;

/** Props of `ContextMenuSubPositioner`, the fixed-position wrapper placed next to the sub trigger. */
export type ContextMenuSubPositionerProps = DropdownMenuSubPositionerProps;

/** Props of `ContextMenuSubContent`, the `role="menu"` panel of a submenu. */
export type ContextMenuSubContentProps = DropdownMenuSubContentProps;
