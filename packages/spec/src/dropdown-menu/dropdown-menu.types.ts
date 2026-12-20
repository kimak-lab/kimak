import type { CommonProps } from "../types.js";
import type { DropdownMenuPart } from "./dropdown-menu.anatomy.js";

/** The side of the trigger a menu is placed on. */
export type DropdownMenuSide = "top" | "right" | "bottom" | "left";

/** Where a menu sits along the edge of its trigger. `start` and `end` follow `dir`. */
export type DropdownMenuAlign = "start" | "center" | "end";

/** The checked state of a checkbox item: `"indeterminate"` is neither on nor off. */
export type DropdownMenuCheckedState = boolean | "indeterminate";

/** The root props of the dropdown menu. */
export interface DropdownMenuProps extends CommonProps {
  /** Overrides generated ids for individual parts. */
  ids?: Partial<Record<DropdownMenuPart, string>>;
  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * While open, the page does not scroll and everything outside the menu is inert.
   * @default true
   */
  modal?: boolean;
  /**
   * Preferred side of the trigger. Flips to the opposite side when it does not fit.
   * @default "bottom"
   */
  side?: DropdownMenuSide;
  /**
   * Alignment against the trigger on the cross axis. `start` / `end` follow `dir`.
   * @default "start"
   */
  align?: DropdownMenuAlign;
  /**
   * Gap between the trigger and the positioner, in px.
   * @default 4
   */
  sideOffset?: number;
  /**
   * Shift along the cross axis, in px. Positive values move the menu away from the aligned edge.
   * @default 0
   */
  alignOffset?: number;
  /**
   * Minimum distance from the viewport edge, in px.
   * @default 8
   */
  collisionPadding?: number;
  /**
   * Whether the arrow keys wrap from the last item to the first and back.
   * @default false
   */
  loopFocus?: boolean;
  /**
   * Close when Escape is pressed.
   * @default true
   */
  closeOnEscape?: boolean;
  /**
   * Close on a pointer down or a focus move outside the menu and its trigger.
   * @default true
   */
  closeOnInteractOutside?: boolean;
}

/** The event callbacks of the dropdown menu root. */
export interface DropdownMenuEvents {
  /** Fired when the menu requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}

/** The props of the trigger part. */
export interface DropdownMenuTriggerProps {
  /**
   * The trigger does not open the menu.
   * @default false
   */
  disabled?: boolean;
}

/** The props of an item. */
export interface DropdownMenuItemProps {
  /**
   * The item cannot be highlighted or activated. The arrow keys and typeahead skip it.
   * @default false
   */
  disabled?: boolean;
  /**
   * Close the whole menu when the item is activated.
   * @default true
   */
  closeOnSelect?: boolean;
  /** The text typeahead matches. Defaults to the item's text content. */
  textValue?: string;
}

/** The props of a checkbox item. */
export interface DropdownMenuCheckboxItemProps {
  /**
   * Whether the item is checked. The parent owns the state: there is no `defaultChecked`.
   * @default false
   */
  checked?: DropdownMenuCheckedState;
  /** Fired with the next checked state when the user activates the item. */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * The item cannot be highlighted or activated. The arrow keys and typeahead skip it.
   * @default false
   */
  disabled?: boolean;
  /**
   * Close the whole menu when the item is activated.
   * @default false
   */
  closeOnSelect?: boolean;
  /** The text typeahead matches. Defaults to the item's text content. */
  textValue?: string;
}

/** The props of a radio group. */
export interface DropdownMenuRadioGroupProps {
  /** The value of the checked radio item. The parent owns the state: pair with `onValueChange`. */
  value?: string;
  /** Fired with the value of the radio item the user activates. */
  onValueChange?: (value: string) => void;
}

/** The props of a radio item. */
export interface DropdownMenuRadioItemProps {
  /** The value the item gives the group when it is checked. */
  value: string;
  /**
   * The item cannot be highlighted or activated. The arrow keys and typeahead skip it.
   * @default false
   */
  disabled?: boolean;
  /**
   * Close the whole menu when the item is activated.
   * @default false
   */
  closeOnSelect?: boolean;
  /** The text typeahead matches. Defaults to the item's text content. */
  textValue?: string;
}

/** The props of a sub trigger. */
export interface DropdownMenuSubTriggerProps {
  /**
   * The sub trigger cannot be highlighted and does not open its submenu.
   * @default false
   */
  disabled?: boolean;
  /** The text typeahead matches. Defaults to the sub trigger's text content. */
  textValue?: string;
}

/** The props of the root of a submenu. */
export interface DropdownMenuSubProps {
  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Gap between the sub trigger and the submenu, in px.
   * @default 0
   */
  sideOffset?: number;
  /**
   * Shift along the cross axis, in px.
   * @default 0
   */
  alignOffset?: number;
  /**
   * Minimum distance from the viewport edge, in px.
   * @default 8
   */
  collisionPadding?: number;
  /**
   * Whether the arrow keys wrap from the last item to the first and back.
   * @default false
   */
  loopFocus?: boolean;
}

/** The event callbacks of the root of a submenu. */
export interface DropdownMenuSubEvents {
  /** Fired when the submenu requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}
