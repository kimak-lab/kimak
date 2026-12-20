import type { TooltipEvents, TooltipProps as TooltipSpecProps } from "@kimak/spec";
import type { Position } from "../platform/position.js";
import type { CommonProps } from "../types.js";
import type { TooltipGroup } from "./tooltip.group.js";

export type { TooltipAlign, TooltipSide } from "@kimak/spec";

export interface TooltipProps extends TooltipSpecProps, TooltipEvents, CommonProps {
  /**
   * The group of the nearest `TooltipProvider`, set by the adapter. It supplies the delays this
   * tooltip does not set, the skipped open delay, and the rule that one tooltip is open at a time.
   * Not part of the consumer API.
   */
  group?: TooltipGroup;
}

/** Which optional parts are in the DOM. */
export interface TooltipRendered {
  content: boolean;
}

/** The state of a tooltip machine. */
export interface TooltipContext {
  /** Uncontrolled open state. Ignored while `props.open` is defined. */
  open: boolean;
  /** Whether the last opening did not wait for the open delay. Only meaningful while open. */
  instant: boolean;
  /** Last measured placement. `null` until the positioner is measured. */
  position: Position | null;
  /** Whether the content is in the DOM, so `aria-describedby` never dangles. */
  rendered: TooltipRendered;
}

/** The events a tooltip machine handles. */
export type TooltipEvent =
  /** `instant` tells that the opening skipped the open delay (focus, a warm group, a zero delay). */
  | { type: "OPEN"; instant?: boolean }
  | { type: "CLOSE" }
  | { type: "POSITION"; position: Position }
  | { type: "PART_RENDERED"; part: keyof TooltipRendered; rendered: boolean };

/** The defaults the machine and `connect()` apply to props that are not set. */
export const tooltipDefaults = {
  openDelay: 700,
  closeDelay: 0,
  side: "top",
  align: "center",
  sideOffset: 6,
  collisionPadding: 8,
  closeOnEscape: true,
  closeOnPointerDown: true,
} as const;
