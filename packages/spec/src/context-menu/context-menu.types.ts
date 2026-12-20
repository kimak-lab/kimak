import type { CommonProps } from "../types.js";
import type {
  DropdownMenuCheckboxItemProps,
  DropdownMenuCheckedState,
  DropdownMenuEvents,
  DropdownMenuItemProps,
  DropdownMenuProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRadioItemProps,
  DropdownMenuSubEvents,
  DropdownMenuSubProps,
  DropdownMenuSubTriggerProps,
  DropdownMenuTriggerProps,
} from "../dropdown-menu/dropdown-menu.types.js";
import type { ContextMenuPart } from "./context-menu.anatomy.js";

/**
 * The root props of the context menu: the dropdown menu's behavior props. There is no `open`
 * or `defaultOpen`, because a context menu opens at a point, which a boolean cannot say, and no
 * `side`, `align`, or offsets, because the menu always opens with its top start corner at the
 * point.
 */
export interface ContextMenuProps
  extends
    CommonProps,
    Pick<
      DropdownMenuProps,
      "modal" | "collisionPadding" | "loopFocus" | "closeOnEscape" | "closeOnInteractOutside"
    > {
  /** Overrides generated ids for individual parts. */
  ids?: Partial<Record<ContextMenuPart, string>>;
}

/** The event callbacks of the context menu root. */
export interface ContextMenuEvents extends DropdownMenuEvents {
  /** Fired when the menu requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}

/** The props of the trigger part, the area the menu opens from. */
export interface ContextMenuTriggerProps extends DropdownMenuTriggerProps {
  /**
   * The area does not open the menu, and the browser's own context menu opens instead.
   * @default false
   */
  disabled?: boolean;
}

/** The checked state of a checkbox item: `"indeterminate"` is neither on nor off. */
export type ContextMenuCheckedState = DropdownMenuCheckedState;

/** The props of an item. They are the dropdown menu item's. */
export type ContextMenuItemProps = DropdownMenuItemProps;

/** The props of a checkbox item. They are the dropdown menu checkbox item's. */
export type ContextMenuCheckboxItemProps = DropdownMenuCheckboxItemProps;

/** The props of a radio group. They are the dropdown menu radio group's. */
export type ContextMenuRadioGroupProps = DropdownMenuRadioGroupProps;

/** The props of a radio item. They are the dropdown menu radio item's. */
export type ContextMenuRadioItemProps = DropdownMenuRadioItemProps;

/** The props of a sub trigger. They are the dropdown menu sub trigger's. */
export type ContextMenuSubTriggerProps = DropdownMenuSubTriggerProps;

/** The props of the root of a submenu. They are the dropdown menu submenu's. */
export type ContextMenuSubProps = DropdownMenuSubProps;

/** The event callbacks of the root of a submenu. */
export type ContextMenuSubEvents = DropdownMenuSubEvents;
