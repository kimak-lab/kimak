import type { CommonProps } from "../types.js";
import type { TooltipPart } from "./tooltip.anatomy.js";

/** The side of the trigger the tooltip is placed on. */
export type TooltipSide = "top" | "right" | "bottom" | "left";

/** Where the tooltip sits along the edge of the trigger. */
export type TooltipAlign = "start" | "center" | "end";

/** The props of the tooltip root. */
export interface TooltipProps extends CommonProps {
  /** Overrides generated ids for individual parts. */
  ids?: Partial<Record<TooltipPart, string>>;
  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * How long the pointer must rest on the trigger before the tooltip opens, in ms. Keyboard focus
   * opens it at once. A tooltip inside a `TooltipProvider` uses the provider's value when this
   * prop is not set.
   * @default 700
   */
  openDelay?: number;
  /**
   * How long after the pointer leaves the trigger and the content the tooltip closes, in ms. A
   * tooltip inside a `TooltipProvider` uses the provider's value when this prop is not set.
   * @default 0
   */
  closeDelay?: number;
  /**
   * The tooltip never opens, and an open tooltip closes.
   * @default false
   */
  disabled?: boolean;
  /**
   * Preferred side of the trigger. Flips to the opposite side when it does not fit.
   * @default "top"
   */
  side?: TooltipSide;
  /**
   * Alignment against the trigger on the cross axis. `start` / `end` follow `dir`.
   * @default "center"
   */
  align?: TooltipAlign;
  /**
   * Gap between the trigger and the positioner, in px.
   * @default 6
   */
  sideOffset?: number;
  /**
   * Minimum distance from the viewport edge, in px.
   * @default 8
   */
  collisionPadding?: number;
  /**
   * Close when Escape is pressed.
   * @default true
   */
  closeOnEscape?: boolean;
  /**
   * Close when the trigger is pressed, because the user is acting on the control.
   * @default true
   */
  closeOnPointerDown?: boolean;
}

/** The event callbacks of the tooltip root. */
export interface TooltipEvents {
  /** Fired when the tooltip requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}
