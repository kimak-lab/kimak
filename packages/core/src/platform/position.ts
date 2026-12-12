import type { Direction } from "../types.js";
import { clamp } from "./numeric.js";

/** The side of the anchor a floating element is placed on. */
export type Side = "top" | "right" | "bottom" | "left";

/** Where a floating element sits along the anchor's edge. `start` and `end` mirror in RTL. */
export type Align = "start" | "center" | "end";

/** A rectangle in viewport coordinates, in px. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A width and height, in px. */
export interface Size {
  width: number;
  height: number;
}

/**
 * Anything that can report a viewport rect, used as an anchor in place of an
 * element. A context menu anchors to the pointer with a zero-size rect.
 *
 * @example
 * ```ts
 * const pointer: VirtualElement = {
 *   getBoundingClientRect: () => ({ left: event.clientX, top: event.clientY, width: 0, height: 0 }),
 * };
 * ```
 */
export interface VirtualElement {
  getBoundingClientRect(): { left: number; top: number; width: number; height: number };
}

/** Placement settings shared by {@link computePosition} and {@link trackPosition}. */
export interface PlacementOptions {
  /**
   * Preferred side. The floating element flips to the opposite side when it
   * overflows and the other side has more room.
   *
   * @default "bottom"
   */
  side?: Side;
  /** @default "center" */
  align?: Align;
  /**
   * Gap between anchor and floating element, in px.
   *
   * @default 0
   */
  sideOffset?: number;
  /**
   * Shift along the cross axis, in px. Positive values move away from the
   * aligned edge into the anchor (`start`, and `center` toward the end;
   * `end` toward the start). Mirrored in RTL like `align`.
   *
   * @default 0
   */
  alignOffset?: number;
  /**
   * Minimum distance from the viewport edge, in px.
   *
   * @default 0
   */
  collisionPadding?: number;
  /**
   * Minimum distance between the arrow and the floating element's edges, in
   * px, so the arrow never sits on a rounded corner.
   *
   * @default 0
   */
  arrowPadding?: number;
  /** @default "ltr" */
  dir?: Direction;
}

/** Input of {@link computePosition}. */
export interface ComputePositionOptions extends PlacementOptions {
  /** Anchor rect in viewport coordinates. */
  anchor: Rect;
  /** Floating element size. */
  floating: Size;
  /** Viewport size. */
  viewport: Size;
}

/** Where to place a floating element, as computed by {@link computePosition}. */
export interface Position {
  /** Left edge of the floating element in viewport coordinates, in px. */
  x: number;
  /** Top edge of the floating element in viewport coordinates, in px. */
  y: number;
  /** Side after collision handling. */
  side: Side;
  align: Align;
  /** Room for the floating element's width before it hits the collision padding, in px. */
  availableWidth: number;
  /** Room for the floating element's height before it hits the collision padding, in px. */
  availableHeight: number;
  anchorWidth: number;
  anchorHeight: number;
  /**
   * Horizontal center of an arrow pointing at the anchor's center, from the
   * floating element's left edge, in px. Set for `top` and `bottom`, else `null`.
   */
  arrowX: number | null;
  /**
   * Vertical center of an arrow pointing at the anchor's center, from the
   * floating element's top edge, in px. Set for `left` and `right`, else `null`.
   */
  arrowY: number | null;
}

const opposite: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

function isVertical(side: Side): boolean {
  switch (side) {
    case "top":
    case "bottom":
      return true;
    case "left":
    case "right":
      return false;
    default: {
      const exhaustive: never = side;
      return exhaustive;
    }
  }
}

function spaceOn(
  side: Side,
  anchor: Rect,
  viewport: Size,
  offset: number,
  padding: number,
): number {
  switch (side) {
    case "top":
      return anchor.y - offset - padding;
    case "bottom":
      return viewport.height - (anchor.y + anchor.height) - offset - padding;
    case "left":
      return anchor.x - offset - padding;
    case "right":
      return viewport.width - (anchor.x + anchor.width) - offset - padding;
    default: {
      const exhaustive: never = side;
      return exhaustive;
    }
  }
}

function mainAxis(side: Side, anchor: Rect, floating: Size, offset: number): number {
  switch (side) {
    case "top":
      return anchor.y - floating.height - offset;
    case "bottom":
      return anchor.y + anchor.height + offset;
    case "left":
      return anchor.x - floating.width - offset;
    case "right":
      return anchor.x + anchor.width + offset;
    default: {
      const exhaustive: never = side;
      return exhaustive;
    }
  }
}

function crossAxis(
  align: Align,
  start: number,
  anchorLength: number,
  floatingLength: number,
  offset: number,
  mirrored: boolean,
): number {
  const resolved: Align =
    mirrored && align !== "center" ? (align === "start" ? "end" : "start") : align;
  // `end` pulls back toward the start; RTL mirrors the whole axis.
  const direction = (align === "end" ? -1 : 1) * (mirrored ? -1 : 1);
  switch (resolved) {
    case "start":
      return start + offset * direction;
    case "center":
      return start + (anchorLength - floatingLength) / 2 + offset * direction;
    case "end":
      return start + anchorLength - floatingLength + offset * direction;
    default: {
      const exhaustive: never = resolved;
      return exhaustive;
    }
  }
}

function arrowCenter(
  anchorStart: number,
  anchorLength: number,
  floatingStart: number,
  floatingLength: number,
  padding: number,
): number {
  const center = anchorStart + anchorLength / 2 - floatingStart;
  // Too small to honor the padding on both ends: keep the arrow centered.
  if (floatingLength < padding * 2) return Math.round(floatingLength / 2);
  return Math.round(clamp(center, padding, floatingLength - padding));
}

/**
 * Places a floating element next to an anchor. Pure: rects in, coordinates out.
 *
 * Flips to the opposite side when the preferred side overflows and the other
 * side has more room, then shifts on the cross axis to stay inside the
 * viewport, and reports where an arrow should sit to point at the anchor.
 *
 * @example
 * ```ts
 * const position = computePosition({
 *   anchor: { x: 400, y: 100, width: 100, height: 40 },
 *   floating: { width: 200, height: 150 },
 *   viewport: { width: 1000, height: 800 },
 *   side: "top",
 *   sideOffset: 4,
 * });
 * ```
 */
export function computePosition(options: ComputePositionOptions): Position {
  const {
    anchor,
    floating,
    viewport,
    side: preferred = "bottom",
    align = "center",
    sideOffset = 0,
    alignOffset = 0,
    collisionPadding = 0,
    arrowPadding = 0,
    dir = "ltr",
  } = options;

  const vertical = isVertical(preferred);
  const needed = vertical ? floating.height : floating.width;
  const preferredSpace = spaceOn(preferred, anchor, viewport, sideOffset, collisionPadding);
  const flipped = opposite[preferred];
  const flippedSpace = spaceOn(flipped, anchor, viewport, sideOffset, collisionPadding);
  const side = needed > preferredSpace && flippedSpace > preferredSpace ? flipped : preferred;

  let x: number;
  let y: number;
  if (vertical) {
    y = mainAxis(side, anchor, floating, sideOffset);
    x = crossAxis(align, anchor.x, anchor.width, floating.width, alignOffset, dir === "rtl");
    x = Math.round(clamp(x, collisionPadding, viewport.width - collisionPadding - floating.width));
    y = Math.round(y);
  } else {
    x = mainAxis(side, anchor, floating, sideOffset);
    y = crossAxis(align, anchor.y, anchor.height, floating.height, alignOffset, false);
    y = Math.round(
      clamp(y, collisionPadding, viewport.height - collisionPadding - floating.height),
    );
    x = Math.round(x);
  }

  const mainSpace = Math.max(0, spaceOn(side, anchor, viewport, sideOffset, collisionPadding));
  const crossWidth = Math.max(0, viewport.width - collisionPadding * 2);
  const crossHeight = Math.max(0, viewport.height - collisionPadding * 2);

  return {
    x,
    y,
    side,
    align,
    availableWidth: Math.round(vertical ? crossWidth : mainSpace),
    availableHeight: Math.round(vertical ? mainSpace : crossHeight),
    anchorWidth: Math.round(anchor.width),
    anchorHeight: Math.round(anchor.height),
    arrowX: vertical ? arrowCenter(anchor.x, anchor.width, x, floating.width, arrowPadding) : null,
    arrowY: vertical
      ? null
      : arrowCenter(anchor.y, anchor.height, y, floating.height, arrowPadding),
  };
}

/** Compares two positions by value, so unchanged measurements can be skipped. */
export function samePosition(a: Position | null, b: Position | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.x === b.x &&
    a.y === b.y &&
    a.side === b.side &&
    a.align === b.align &&
    a.availableWidth === b.availableWidth &&
    a.availableHeight === b.availableHeight &&
    a.anchorWidth === b.anchorWidth &&
    a.anchorHeight === b.anchorHeight &&
    a.arrowX === b.arrowX &&
    a.arrowY === b.arrowY
  );
}

/** Returns the size of the document's viewport, excluding scrollbars. */
export function getViewportSize(doc: Document): Size {
  const view = doc.defaultView;
  const root = doc.documentElement;
  return {
    width: root.clientWidth || view?.innerWidth || 0,
    height: root.clientHeight || view?.innerHeight || 0,
  };
}

function isElement(anchor: HTMLElement | VirtualElement): anchor is HTMLElement {
  return typeof (anchor as Partial<Node>).nodeType === "number";
}

/**
 * Re-runs `update` when the anchor or floating element may have moved:
 * scroll (any ancestor, captured on window), resize, and element resize.
 * Runs `update` once synchronously, then batches into animation frames.
 *
 * A virtual anchor is not observed; only scroll and resize trigger updates
 * for it.
 *
 * @returns A cleanup function that removes the listeners and observers.
 */
export function autoUpdate(
  anchor: HTMLElement | VirtualElement,
  floating: HTMLElement,
  update: () => void,
): () => void {
  const view = floating.ownerDocument.defaultView;
  if (!view) {
    update();
    return () => {};
  }

  let frame: number | undefined;
  const schedule = () => {
    if (frame !== undefined) return;
    frame = view.requestAnimationFrame(() => {
      frame = undefined;
      update();
    });
  };

  view.addEventListener("scroll", schedule, { capture: true, passive: true });
  view.addEventListener("resize", schedule);

  const Observer = (view as Window & typeof globalThis).ResizeObserver;
  const observer = typeof Observer === "function" ? new Observer(schedule) : undefined;
  if (isElement(anchor)) observer?.observe(anchor);
  observer?.observe(floating);

  update();

  return () => {
    if (frame !== undefined) view.cancelAnimationFrame(frame);
    view.removeEventListener("scroll", schedule, { capture: true });
    view.removeEventListener("resize", schedule);
    observer?.disconnect();
  };
}

/** Options for {@link trackPosition}. */
export interface TrackPositionOptions {
  /** The element or virtual element to place against. */
  anchor: HTMLElement | VirtualElement;
  /** The element that is positioned (the positioner part). Its size is measured. */
  floating: HTMLElement;
  /** Placement settings. Read on every update, so prop changes apply without restarting. */
  getOptions?: () => PlacementOptions;
  /** Receives each new position. Not called when the position did not change. */
  onPosition: (position: Position) => void;
}

/**
 * Keeps a floating element placed against an anchor: measures both, computes
 * the position, and reports it whenever scroll, resize, or element resize may
 * have moved it. Reports once synchronously.
 *
 * @returns A cleanup function that stops tracking.
 *
 * @example
 * ```ts
 * const stop = trackPosition({
 *   anchor: trigger,
 *   floating: positioner,
 *   getOptions: () => ({ side: props().side, sideOffset: 4 }),
 *   onPosition: (position) => service.send({ type: "POSITION", position }),
 * });
 * ```
 */
export function trackPosition(options: TrackPositionOptions): () => void {
  const { anchor, floating, getOptions, onPosition } = options;
  let last: Position | null = null;

  return autoUpdate(anchor, floating, () => {
    const anchorRect = anchor.getBoundingClientRect();
    const floatingRect = floating.getBoundingClientRect();
    const position = computePosition({
      ...getOptions?.(),
      anchor: {
        x: anchorRect.left,
        y: anchorRect.top,
        width: anchorRect.width,
        height: anchorRect.height,
      },
      floating: { width: floatingRect.width, height: floatingRect.height },
      viewport: getViewportSize(floating.ownerDocument),
    });
    if (samePosition(last, position)) return;
    last = position;
    onPosition(position);
  });
}

/** Inline style of a positioner part, as returned by {@link getPositionerStyle}. */
export type PositionerStyle = Record<string, string | number | undefined>;

function px(value: number | null | undefined): string | undefined {
  return value == null ? undefined : `${value}px`;
}

/**
 * Builds the inline style of an overlay's positioner part from the last
 * measured position: fixed positioning, a `transform` to the computed
 * coordinates, and the `--kimak-available-width`, `--kimak-available-height`,
 * `--kimak-anchor-width`, `--kimak-anchor-height`, `--kimak-arrow-x`, and
 * `--kimak-arrow-y` variables. Before the first measurement the transform and
 * variables are `undefined`.
 */
export function getPositionerStyle(position: Position | null): PositionerStyle {
  return {
    position: "fixed",
    top: 0,
    left: 0,
    minWidth: "max-content",
    transform: position ? `translate3d(${position.x}px, ${position.y}px, 0)` : undefined,
    "--kimak-available-width": px(position?.availableWidth),
    "--kimak-available-height": px(position?.availableHeight),
    "--kimak-anchor-width": px(position?.anchorWidth),
    "--kimak-anchor-height": px(position?.anchorHeight),
    "--kimak-arrow-x": px(position?.arrowX),
    "--kimak-arrow-y": px(position?.arrowY),
  };
}
