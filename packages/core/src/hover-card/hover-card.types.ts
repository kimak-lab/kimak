import type { HoverCardEvents, HoverCardProps as HoverCardSpecProps } from "@kimak/spec";
import type { Position } from "../platform/position.js";
import type { CommonProps } from "../types.js";

export type { HoverCardAlign, HoverCardSide } from "@kimak/spec";

export interface HoverCardProps extends HoverCardSpecProps, HoverCardEvents, CommonProps {}

/** The state of a hover card machine. */
export interface HoverCardContext {
  /** Uncontrolled open state. Ignored while `props.open` is defined. */
  open: boolean;
  /** Last measured placement. `null` until the positioner is measured. */
  position: Position | null;
}

/** The events a hover card machine handles. */
export type HoverCardEvent =
  { type: "OPEN" } | { type: "CLOSE" } | { type: "POSITION"; position: Position };

/** The defaults the machine and `connect()` apply to props that are not set. */
export const hoverCardDefaults = {
  openDelay: 700,
  closeDelay: 300,
  side: "bottom",
  align: "center",
  sideOffset: 4,
  collisionPadding: 8,
  closeOnEscape: true,
} as const;
