import type { CommonProps } from "../types.js";
import type { HoverCardPart } from "./hover-card.anatomy.js";

/** The side of the trigger the hover card is placed on. */
export type HoverCardSide = "top" | "right" | "bottom" | "left";

/** Where the hover card sits along the edge of the trigger. */
export type HoverCardAlign = "start" | "center" | "end";

/** The props of the hover card root. */
export interface HoverCardProps extends CommonProps {
  /** Overrides generated ids for individual parts. */
  ids?: Partial<Record<HoverCardPart, string>>;
  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * How long a mouse or pen pointer must rest on the trigger, or keyboard focus must stay on it,
   * before the card opens, in ms. A touch pointer never opens the card.
   * @default 700
   */
  openDelay?: number;
  /**
   * How long after the pointer has left the trigger and the card, and focus is in neither, the
   * card closes, in ms.
   * @default 300
   */
  closeDelay?: number;
  /**
   * The card never opens, and an open card closes.
   * @default false
   */
  disabled?: boolean;
  /**
   * Preferred side of the trigger. Flips to the opposite side when it does not fit.
   * @default "bottom"
   */
  side?: HoverCardSide;
  /**
   * Alignment against the trigger on the cross axis. `start` / `end` follow `dir`.
   * @default "center"
   */
  align?: HoverCardAlign;
  /**
   * Gap between the trigger and the positioner, in px.
   * @default 4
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
}

/** The event callbacks of the hover card root. */
export interface HoverCardEvents {
  /** Fired when the hover card requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}
