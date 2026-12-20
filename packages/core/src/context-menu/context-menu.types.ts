import type { ContextMenuEvents, ContextMenuProps as ContextMenuSpecProps } from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { Point as ContextMenuPoint } from "../platform/pointer-drag.js";

/**
 * Props of the context menu machine: the spec props, the event callbacks, and the core common
 * props. There is no `open`, `defaultOpen`, `side`, `align`, or offset: the menu opens at a
 * point, with its top start corner on it.
 */
export interface ContextMenuProps extends ContextMenuSpecProps, ContextMenuEvents, CommonProps {}

/** What the adapter passes to the getter of the trigger, the area the menu opens from. */
export interface ContextMenuTriggerOptions {
  /** The area does not open the menu, and the browser's own context menu opens instead. */
  disabled?: boolean | undefined;
}

/** How long a touch or a pen must stay down on the area before the menu opens, in ms. */
export const CONTEXT_MENU_LONG_PRESS_DELAY = 700;

/** How far a touch or a pen may move during a long press before it is a scroll or a drag, in px. */
export const CONTEXT_MENU_LONG_PRESS_TOLERANCE = 10;
