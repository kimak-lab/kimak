import type { Direction } from "../types.js";
import { clamp } from "./numeric.js";
import type { Rect } from "./position.js";

/** A point in viewport coordinates (`clientX` / `clientY`), in px. */
export interface Point {
  x: number;
  y: number;
}

/** Callbacks for {@link trackPointerDrag}. */
export interface PointerDragOptions {
  /** Called for every `pointermove` of the tracked pointer while the drag lasts. */
  onMove: (point: Point, event: PointerEvent) => void;
  /**
   * Called once when the drag ends, with the `pointerup` or `pointercancel` event that ended it.
   * Check `event.type` to tell a release from a cancel. Not called when the returned cleanup
   * ends the drag.
   */
  onEnd?: (point: Point, event: PointerEvent) => void;
}

/** Options for {@link getPointRatio}. */
export interface PointRatioOptions {
  /**
   * The axis to measure along. A vertical ratio counts from the bottom edge, as a vertical
   * slider grows upward.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * The reading direction. In `"rtl"` a horizontal ratio counts from the right edge.
   * @default "ltr"
   */
  dir?: Direction;
  /**
   * Counts from the opposite edge. Combines with `dir`, so an inverted RTL ratio counts from
   * the left edge again.
   * @default false
   */
  inverted?: boolean;
}

/**
 * Follows one pointer from its `pointerdown` until it is released or cancelled.
 *
 * The pointer is captured on `target`, so the drag keeps reporting when the pointer leaves the
 * element or the window. Moves come from the owner document, which also covers environments
 * without pointer capture. Events from other pointers (a second finger) are ignored. The
 * `pointerdown` itself is not reported; handle it in the caller.
 *
 * @param target - The element that received `event`, usually the slider control or thumb.
 * @param event - The `pointerdown` event that starts the drag.
 * @returns A cleanup function that stops tracking and releases the capture. It also runs on
 *   release, and calling it twice is safe.
 *
 * @example
 * control.addEventListener("pointerdown", (event) => {
 *   setValueFromPoint({ x: event.clientX, y: event.clientY });
 *   trackPointerDrag(control, event, {
 *     onMove: (point) => setValueFromPoint(point),
 *     onEnd: () => commitValue(),
 *   });
 * });
 */
export function trackPointerDrag(
  target: HTMLElement,
  event: PointerEvent,
  options: PointerDragOptions,
): () => void {
  const { pointerId } = event;
  const doc = target.ownerDocument;
  let active = true;

  // jsdom and some older engines have no pointer capture, and `setPointerCapture` throws for a
  // pointer that is no longer active (a synthetic or already released event).
  try {
    target.setPointerCapture?.(pointerId);
  } catch {
    // Without capture the document listeners below still see every move.
  }

  const handleMove = (moveEvent: PointerEvent): void => {
    if (moveEvent.pointerId !== pointerId) return;
    options.onMove(getEventPoint(moveEvent), moveEvent);
  };

  const handleEnd = (endEvent: PointerEvent): void => {
    if (endEvent.pointerId !== pointerId) return;
    cleanup();
    options.onEnd?.(getEventPoint(endEvent), endEvent);
  };

  const cleanup = (): void => {
    if (!active) return;
    active = false;
    doc.removeEventListener("pointermove", handleMove);
    doc.removeEventListener("pointerup", handleEnd);
    doc.removeEventListener("pointercancel", handleEnd);
    try {
      if (target.hasPointerCapture?.(pointerId)) target.releasePointerCapture(pointerId);
    } catch {
      // The pointer is already gone; there is nothing left to release.
    }
  };

  doc.addEventListener("pointermove", handleMove);
  doc.addEventListener("pointerup", handleEnd);
  doc.addEventListener("pointercancel", handleEnd);

  return cleanup;
}

/**
 * Returns where `point` sits along `rect`, as a ratio from 0 to 1.
 *
 * Points outside the rect are clamped to its edges. A rect with no length on the measured axis
 * returns `0`. Multiply the ratio by the range, or pass it as a percentage to
 * `getValueFromPercent`, to get a slider value.
 *
 * @example
 * const rect = control.getBoundingClientRect();
 * getPointRatio({ x: event.clientX, y: event.clientY }, rect, { dir: "rtl" });
 */
export function getPointRatio(point: Point, rect: Rect, options: PointRatioOptions = {}): number {
  const { orientation = "horizontal", dir = "ltr", inverted = false } = options;
  const vertical = orientation === "vertical";
  const length = vertical ? rect.height : rect.width;
  if (!(length > 0)) return 0;

  const offset = vertical ? point.y - rect.y : point.x - rect.x;
  let ratio = clamp(offset / length, 0, 1);
  // Screen y grows downward, but a vertical slider's minimum sits at the bottom.
  if (vertical) ratio = 1 - ratio;
  if (!vertical && dir === "rtl") ratio = 1 - ratio;
  if (inverted) ratio = 1 - ratio;
  return ratio;
}

function getEventPoint(event: PointerEvent): Point {
  return { x: event.clientX, y: event.clientY };
}
