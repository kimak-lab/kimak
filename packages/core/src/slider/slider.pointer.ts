import { sliderAnatomy } from "@kimak/spec";
import { getPointRatio, trackPointerDrag, type Point } from "../platform/pointer-drag.js";
import type { SliderService } from "./slider.machine.js";
import { sliderDefaults } from "./slider.types.js";

/** The structural slice of a DOM pointer event the slider's `pointerdown` handler reads. */
export interface SliderPointerEvent {
  pointerId: number;
  button: number;
  clientX: number;
  clientY: number;
  target: EventTarget | null;
  currentTarget: EventTarget | null;
  preventDefault: () => void;
}

// The drag in progress per slider, so `trackSlider`'s cleanup can end a drag that is still
// running when the slider unmounts. A WeakMap, because the machine context holds no functions.
const activeDrags = new WeakMap<SliderService, () => void>();

/**
 * Where `point` sits along the slider's track, from 0 at the minimum to 100 at the maximum,
 * mirrored for `dir` and `orientation`. Reads the track's box (the root's when there is no
 * track), so call it from a handler or an animation frame, never while building props.
 */
function measurePercent(service: SliderService, point: Point): number | null {
  const control = service.refs.track ?? service.refs.root;
  if (!control) return null;
  const { props } = service.getSnapshot();
  const ratio = getPointRatio(point, control.getBoundingClientRect(), {
    orientation: props.orientation ?? sliderDefaults.orientation,
    dir: props.dir ?? "ltr",
  });
  return ratio * 100;
}

/** Moves focus to the thumb the drag moves, without scrolling the page to it. */
function focusDraggedThumb(service: SliderService): void {
  const index = service.getSnapshot().context.drag?.index;
  if (index === undefined) return;
  const thumb = service.refs[`thumb:${index}`];
  if (thumb && thumb.ownerDocument.activeElement !== thumb) thumb.focus({ preventScroll: true });
}

/** The index of the thumb the pointer went down on, or `undefined` when it was the track. */
function getPressedThumbIndex(root: HTMLElement, target: EventTarget | null): number | undefined {
  if (!(target instanceof Element)) return undefined;
  const thumb = target.closest(sliderAnatomy.thumb.selector);
  if (!thumb || !root.contains(thumb)) return undefined;
  const index = Number(thumb.getAttribute("data-index"));
  return Number.isInteger(index) ? index : undefined;
}

/**
 * Starts a pointer drag on the slider from its root's `pointerdown`: the pressed thumb, or the
 * closest one, moves to the pointer, takes focus, and follows the pointer until it is released.
 *
 * The pointer is captured on the root through `trackPointerDrag`. Moves are measured and sent at
 * most once per animation frame; the release sends the last position before `DRAG_END`, so the
 * committed value is where the pointer let go.
 */
export function startSliderDrag(service: SliderService, event: SliderPointerEvent): void {
  // Only the primary button drags; a second pointer during a drag is ignored.
  if (event.button !== 0 || activeDrags.has(service)) return;
  const root = service.refs.root;
  const { props } = service.getSnapshot();
  if (!root || props.disabled || props.readOnly) return;
  const percent = measurePercent(service, { x: event.clientX, y: event.clientY });
  if (percent === null) return;

  // Keeps the browser from moving focus to the root, selecting text, or emulating mouse events;
  // focus goes to the thumb below instead.
  event.preventDefault();
  const index = getPressedThumbIndex(root, event.target);
  service.send({ type: "DRAG_START", percent, ...(index === undefined ? {} : { index }) });
  focusDraggedThumb(service);

  const view = root.ownerDocument.defaultView;
  let frame = 0;
  let pending: Point | null = null;

  const sendMove = () => {
    frame = 0;
    if (!pending) return;
    const next = measurePercent(service, pending);
    pending = null;
    if (next === null) return;
    service.send({ type: "DRAG_MOVE", percent: next });
    // A drag that starts on stacked thumbs can hand over to the twin that moves toward the
    // pointer; focus follows it.
    focusDraggedThumb(service);
  };

  const stopTracking = trackPointerDrag(root, event as unknown as PointerEvent, {
    onMove: (point) => {
      pending = point;
      if (frame) return;
      if (view?.requestAnimationFrame) frame = view.requestAnimationFrame(sendMove);
      else sendMove();
    },
    onEnd: (point) => {
      if (frame) view?.cancelAnimationFrame(frame);
      pending = point;
      sendMove();
      activeDrags.delete(service);
      service.send({ type: "DRAG_END" });
    },
  });

  activeDrags.set(service, () => {
    if (frame) view?.cancelAnimationFrame(frame);
    stopTracking();
    activeDrags.delete(service);
    service.send({ type: "DRAG_END" });
  });
}

/** Ends the drag in progress on `service`, if any, as if the pointer were released in place. */
export function stopSliderDrag(service: SliderService): void {
  activeDrags.get(service)?.();
}
