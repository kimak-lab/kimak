import type { Point } from "./pointer-drag.js";
import type { Rect, Side } from "./position.js";

/** Options for {@link createHoverIntent}. Read again on every call, so prop changes apply. */
export interface HoverIntentOptions {
  /**
   * How long the pointer must stay before `onOpen` runs, in ms.
   * @default 0
   */
  openDelay?: number;
  /**
   * How long after the pointer leaves `onClose` runs, in ms.
   * @default 0
   */
  closeDelay?: number;
  /** Called when the open delay has passed. */
  onOpen: () => void;
  /** Called when the close delay has passed. */
  onClose: () => void;
}

/** The handle returned by {@link createHoverIntent}. */
export interface HoverIntent {
  /** The pointer entered: cancels a pending close and schedules `onOpen`. */
  enter: () => void;
  /** The pointer left: cancels a pending open and schedules `onClose`. */
  leave: () => void;
  /** Drops any pending open or close. Call it on unmount. */
  cancel: () => void;
}

/** Options for {@link createDelayGroup}. */
export interface DelayGroupOptions {
  /**
   * How long after the last member closed a new member still opens without its delay, in ms.
   * @default 300
   */
  skipDelay?: number;
}

/** A set of hover-opened overlays that share their open delay. See {@link createDelayGroup}. */
export interface DelayGroup {
  /** Whether a member should open now instead of waiting for its open delay. */
  shouldSkipDelay: () => boolean;
  /** Call when a member opens. Call it once per open. */
  notifyOpen: () => void;
  /** Call when a member closes. Call it once per close that follows a `notifyOpen`. */
  notifyClose: () => void;
}

/** Options for {@link trackSafePolygon}. */
export interface SafePolygonOptions {
  /** Returns the current safe area, usually from {@link getSafePolygon}. Read on every move. */
  getPolygon: () => readonly Point[];
  /** Whether the pointer is over the floating content, for example `content.contains(event.target)`. */
  isInsideFloating: (point: Point, event: PointerEvent) => boolean;
  /** Called once when the pointer leaves the safe area without reaching the content. */
  onLeave: () => void;
}

const DEFAULT_SKIP_DELAY = 300;
const DEFAULT_SAFE_POLYGON_BUFFER = 2;

/**
 * Delays open and close in response to the pointer entering and leaving, as tooltips, hover
 * cards, and submenus do.
 *
 * `enter()` during a pending close keeps the overlay open; `leave()` during a pending open
 * means it never opens. A delay of `0` runs the callback synchronously. `enter()` while an open
 * is already pending keeps the original schedule, so jitter on the trigger does not push the
 * open back. The callbacks run even when the overlay is already in that state; the machine
 * ignores a redundant `OPEN` or `CLOSE`.
 *
 * @param getOptions - Returns the current options. Called on every `enter()` and `leave()`.
 *
 * @example
 * const intent = createHoverIntent(() => ({
 *   openDelay: props.openDelay,
 *   closeDelay: props.closeDelay,
 *   onOpen: () => service.send({ type: "OPEN" }),
 *   onClose: () => service.send({ type: "CLOSE" }),
 * }));
 * trigger.addEventListener("pointerenter", intent.enter);
 * trigger.addEventListener("pointerleave", intent.leave);
 */
export function createHoverIntent(getOptions: () => HoverIntentOptions): HoverIntent {
  let openTimer: ReturnType<typeof setTimeout> | undefined;
  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  const clearOpen = (): void => {
    if (openTimer !== undefined) clearTimeout(openTimer);
    openTimer = undefined;
  };
  const clearClose = (): void => {
    if (closeTimer !== undefined) clearTimeout(closeTimer);
    closeTimer = undefined;
  };

  return {
    enter() {
      clearClose();
      if (openTimer !== undefined) return;
      const { openDelay = 0, onOpen } = getOptions();
      if (openDelay <= 0) {
        onOpen();
        return;
      }
      openTimer = setTimeout(() => {
        openTimer = undefined;
        getOptions().onOpen();
      }, openDelay);
    },
    leave() {
      clearOpen();
      if (closeTimer !== undefined) return;
      const { closeDelay = 0, onClose } = getOptions();
      if (closeDelay <= 0) {
        onClose();
        return;
      }
      closeTimer = setTimeout(() => {
        closeTimer = undefined;
        getOptions().onClose();
      }, closeDelay);
    },
    cancel() {
      clearOpen();
      clearClose();
    },
  };
}

/**
 * Creates a group of hover-opened overlays, such as the tooltips of one toolbar, that skip
 * their open delay while another member is open or has just closed.
 *
 * Moving the pointer along a toolbar then shows each tooltip at once instead of waiting the
 * delay again for every button. Create one group per toolbar or per app, outside any
 * component.
 *
 * @example
 * const group = createDelayGroup();
 * const intent = createHoverIntent(() => ({
 *   openDelay: group.shouldSkipDelay() ? 0 : 700,
 *   onOpen: () => { open(); group.notifyOpen(); },
 *   onClose: () => { close(); group.notifyClose(); },
 * }));
 */
export function createDelayGroup(options: DelayGroupOptions = {}): DelayGroup {
  const { skipDelay = DEFAULT_SKIP_DELAY } = options;
  let openCount = 0;
  let lastClosedAt = -Infinity;

  return {
    shouldSkipDelay() {
      return openCount > 0 || Date.now() - lastClosedAt < skipDelay;
    },
    notifyOpen() {
      openCount += 1;
    },
    notifyClose() {
      // An unbalanced close must not push the count negative and block skipping forever.
      openCount = Math.max(0, openCount - 1);
      lastClosedAt = Date.now();
    },
  };
}

/**
 * Tests whether `point` lies inside `polygon`, using the even-odd rule.
 *
 * `polygon` lists the corners in order, either winding. Points exactly on an edge may count as
 * either side.
 */
export function isPointInPolygon(point: Point, polygon: readonly Point[]): boolean {
  let inside = false;
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const current = polygon[index] as Point;
    const before = polygon[previous] as Point;
    // Cast a ray to the right of the point and flip `inside` for every edge it crosses.
    const crossesRow = current.y > point.y !== before.y > point.y;
    if (
      crossesRow &&
      point.x <
        ((before.x - current.x) * (point.y - current.y)) / (before.y - current.y) + current.x
    ) {
      inside = !inside;
    }
  }
  return inside;
}

/**
 * Builds the safe area between the point where the pointer left the trigger and the near edge
 * of the floating content.
 *
 * While the pointer stays inside it, on its way to the content, the content stays open. The
 * area is a quadrilateral from the exit point to the content edge that faces the trigger.
 * `buffer` widens it on every side and makes it overlap the content, so there is no gap the
 * pointer can slip through.
 *
 * @param exit - Where the pointer left the trigger.
 * @param floating - The rect of the floating content, in the same coordinates as `exit`.
 * @param side - The side of the trigger the content is placed on.
 * @param buffer - Extra room on every side, in px.
 * @returns The corners of the polygon, in order.
 *
 * @example
 * trigger.addEventListener("pointerleave", (event) => {
 *   const exit = { x: event.clientX, y: event.clientY };
 *   trackSafePolygon(document, {
 *     getPolygon: () => getSafePolygon(exit, content.getBoundingClientRect(), "right"),
 *     isInsideFloating: (_point, move) => content.contains(move.target as Node),
 *     onLeave: () => intent.leave(),
 *   });
 * });
 */
export function getSafePolygon(
  exit: Point,
  floating: Rect,
  side: Side,
  buffer: number = DEFAULT_SAFE_POLYGON_BUFFER,
): Point[] {
  const left = floating.x;
  const right = floating.x + floating.width;
  const top = floating.y;
  const bottom = floating.y + floating.height;

  // Each polygon starts with the exit point split in two (`buffer` either side, pulled back
  // toward the trigger), then the two corners of the near edge, pushed `buffer` into the content.
  switch (side) {
    case "top":
      return [
        { x: exit.x - buffer, y: exit.y + buffer },
        { x: left - buffer, y: bottom - buffer },
        { x: right + buffer, y: bottom - buffer },
        { x: exit.x + buffer, y: exit.y + buffer },
      ];
    case "bottom":
      return [
        { x: exit.x - buffer, y: exit.y - buffer },
        { x: left - buffer, y: top + buffer },
        { x: right + buffer, y: top + buffer },
        { x: exit.x + buffer, y: exit.y - buffer },
      ];
    case "left":
      return [
        { x: exit.x + buffer, y: exit.y - buffer },
        { x: right - buffer, y: top - buffer },
        { x: right - buffer, y: bottom + buffer },
        { x: exit.x + buffer, y: exit.y + buffer },
      ];
    case "right":
      return [
        { x: exit.x - buffer, y: exit.y - buffer },
        { x: left + buffer, y: top - buffer },
        { x: left + buffer, y: bottom + buffer },
        { x: exit.x - buffer, y: exit.y + buffer },
      ];
    default: {
      const exhaustive: never = side;
      return exhaustive;
    }
  }
}

/**
 * Watches the pointer after it leaves the trigger and calls `onLeave` when it strays from the
 * safe area before reaching the floating content.
 *
 * Tracking stops on its own when the pointer reaches the content or `onLeave` has run. Moving
 * back onto the trigger also leaves the polygon, so pair `onLeave` with a hover intent whose
 * `enter()` on the trigger cancels the close.
 *
 * @param doc - The document to listen on, from `getOwnerDocument`.
 * @returns A cleanup function that stops tracking. Calling it twice is safe.
 */
export function trackSafePolygon(doc: Document, options: SafePolygonOptions): () => void {
  let active = true;

  const cleanup = (): void => {
    if (!active) return;
    active = false;
    doc.removeEventListener("pointermove", handleMove);
  };

  const handleMove = (event: PointerEvent): void => {
    const point = { x: event.clientX, y: event.clientY };
    if (options.isInsideFloating(point, event)) {
      cleanup();
      return;
    }
    if (isPointInPolygon(point, options.getPolygon())) return;
    cleanup();
    options.onLeave();
  };

  doc.addEventListener("pointermove", handleMove);
  return cleanup;
}
