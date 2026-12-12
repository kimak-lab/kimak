import type {
  Orientation,
  ToggleGroupEvents,
  ToggleGroupProps as ToggleGroupSpecProps,
} from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { ToggleGroupItemProps } from "@kimak/spec";

/** The props of the toggle group machine: the spec props, `onValueChange`, and `getRootNode`. */
export interface ToggleGroupProps extends ToggleGroupSpecProps, ToggleGroupEvents, CommonProps {}

/** The state of the toggle group machine. */
export interface ToggleGroupContext {
  /** Uncontrolled values of the pressed items. Ignored while `props.value` is defined. */
  value: string[];
  /**
   * The value of the item that has focus, or `null` while focus is outside the group. It is the
   * roving tab stop: that item has `tabIndex=0`. While it is `null` the root is the tab stop and
   * forwards focus into the group.
   */
  focusedValue: string | null;
}

/** An event of the toggle group machine. */
export type ToggleGroupEvent =
  /** The user pressed the item with this value. Ignored while the group is disabled. */
  | { type: "TOGGLE"; value: string }
  /** A programmatic change (`api.setValue`). Applies while disabled too. */
  | { type: "SET_VALUE"; value: string[] }
  /** The item with this value received focus. */
  | { type: "FOCUS"; value: string }
  /** Focus left the group. */
  | { type: "BLUR" }
  /**
   * The item with this value entered or left the DOM. An item removed while it has focus fires
   * no blur, so this is what returns the tab stop to the root.
   */
  | { type: "ITEM_RENDERED"; value: string; rendered: boolean };

/**
 * The slice of the snapshot one item renders from, as `selectToggleGroupItemState` returns it.
 * Item props depend only on it and on the item's own props, so an adapter re-renders an item only
 * when its slice changes.
 */
export interface ToggleGroupItemState {
  /** The item's value is in the group's value. */
  pressed: boolean;
  /** The item has focus, so it is the roving tab stop. */
  focused: boolean;
  /** The whole group is disabled. */
  groupDisabled: boolean;
  /** The group's orientation, written as the item's `data-orientation`. */
  orientation: Orientation;
}

/** The defaults of the toggle group props. */
export const toggleGroupDefaults = {
  multiple: false,
  orientation: "horizontal",
  loop: true,
} as const;
