import { createHoverIntent, getSafePolygon, trackSafePolygon } from "../platform/hover-intent.js";
import type { Side } from "../platform/position.js";
import type { HoverPointerEvent, HoverKeyEvent } from "./hover.types.js";

/**
 * What a hover controller needs from the component that owns it. Every member is a function, read
 * again on each event, so prop changes reach a controller that was created once.
 */
export interface HoverControllerOptions {
  /** Whether the overlay is shown. `false` while the component is disabled. */
  isOpen: () => boolean;
  /**
   * Whether an open state is requested, even while the component is disabled. A disabled overlay
   * that a controlled parent keeps open still gets a close request.
   */
  isRequested: () => boolean;
  /** Whether the component is disabled: it never opens, and an open one closes. */
  isDisabled: () => boolean;
  /** The side of the trigger the content sits on, after collision handling. */
  getSide: () => Side;
  /** How long the pointer must rest on the trigger before it opens, in ms. */
  getOpenDelay: () => number;
  /** How long after the pointer left before it closes, in ms. */
  getCloseDelay: () => number;
  /** Whether pressing the trigger closes the overlay. */
  closesOnPress: () => boolean;
  /** The document the pointer listeners go on. */
  getDocument: () => Document;
  getTrigger: () => HTMLElement | null | undefined;
  getContent: () => HTMLElement | null | undefined;
  /** Watches the component's state. Used while the trigger is mounted, to close a disabled overlay. */
  subscribe: (listener: () => void) => () => void;
  /** Opens the overlay. `instant` is `false` when the opening waited for the open delay. */
  open: (instant: boolean) => void;
  /** Closes the overlay. */
  close: () => void;
  /**
   * Whether something other than the pointer keeps the overlay open, for example focus inside it.
   * While it is `true` a pointer that left does not schedule the close.
   */
  isHeld?: () => boolean;
}

/**
 * What the trigger and the content do with the pointer and the clock, shared by every overlay
 * that opens on hover (Tooltip, Hover Card). Keyboard focus is left to the component, which
 * drives the timers through {@link HoverController.openNow}, {@link HoverController.scheduleOpen},
 * {@link HoverController.scheduleClose}, and {@link HoverController.closeNow}.
 */
export interface HoverController {
  /** The pointer entered the trigger: opens after the open delay (not for touch). */
  pointerEnter: (event: HoverPointerEvent) => void;
  /** The pointer left the trigger: closes after the close delay unless it heads for the content. */
  pointerLeave: (event: HoverPointerEvent) => void;
  /** The trigger was pressed: closes it when `closesOnPress`, and remembers the press. */
  pointerDown: (event: HoverPointerEvent) => void;
  /** A key went down on the trigger: Escape drops an open that is still waiting for its delay. */
  keyDown: (event: HoverKeyEvent) => void;
  /** The pointer entered the content: keeps the overlay open. */
  contentPointerEnter: () => void;
  /** The pointer left the content: closes after the close delay unless it heads for the trigger. */
  contentPointerLeave: (event: HoverPointerEvent) => void;
  /** Reports that the trigger is in the DOM (`true`) or gone (`false`). Wired to the trigger ref. */
  setTriggerMounted: (mounted: boolean) => void;
  /** Stops watching the pointer on its way between the trigger and the content. */
  stopGrace: () => void;
  /** Opens at once, dropping any pending timer. The opening counts as instant. */
  openNow: () => void;
  /** Opens after the open delay, as a hover does. Does nothing while disabled. */
  scheduleOpen: () => void;
  /** Closes after the close delay, dropping a pending open. */
  scheduleClose: () => void;
  /** Closes at once, dropping any pending timer and the pointer tracking. */
  closeNow: () => void;
  /** Drops a pending open or close without changing the state. */
  keepOpen: () => void;
  /** Whether the pointer is on the trigger or the content, or crossing between them. */
  isPointerInside: () => boolean;
  /**
   * Whether a pointer press is still going on. Focus that arrives while it is is not keyboard
   * focus.
   */
  isPressing: () => boolean;
}

const opposite: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

function isTouch(event: HoverPointerEvent): boolean {
  return event.pointerType === "touch";
}

/**
 * Creates the hover controller of one overlay: the open and close timers, the safe area the
 * pointer crosses between the trigger and the content (WCAG 1.4.13, hoverable), the pointer
 * press that tells a click from keyboard focus, and the close of an overlay that gets disabled.
 *
 * The controller holds timers and listeners, so it must outlive a render: create it once per
 * service (see `createServiceLookup`). Its timers stop when the trigger leaves the DOM, which the
 * trigger's ref reports through {@link HoverController.setTriggerMounted}.
 *
 * @example
 * ```ts
 * const controller = createHoverController({
 *   ...readers,
 *   open: () => service.send({ type: "OPEN" }),
 *   close: () => service.send({ type: "CLOSE" }),
 * });
 * trigger.addEventListener("pointerenter", (event) => controller.pointerEnter(event));
 * ```
 */
export function createHoverController(options: HoverControllerOptions): HoverController {
  // True while an open waits for its delay. The opening is "instant" when it did not wait.
  let waiting = false;
  let pointerInside = false;
  let stopGraceTracking: (() => void) | null = null;
  let unsubscribe: (() => void) | null = null;
  let pointerIsDown = false;
  let removePointerRelease: (() => void) | null = null;

  const intent = createHoverIntent(() => ({
    openDelay: options.getOpenDelay(),
    closeDelay: options.getCloseDelay(),
    onOpen: () => {
      const instant = !waiting;
      waiting = false;
      options.open(instant);
    },
    onClose: () => {
      waiting = false;
      options.close();
    },
  }));

  const stopGrace = (): void => {
    stopGraceTracking?.();
    stopGraceTracking = null;
  };

  const cancelPending = (): void => {
    intent.cancel();
    waiting = false;
  };

  /** The pointer is gone for good: schedules the close, unless something else holds it open. */
  const finishLeave = (): void => {
    pointerInside = false;
    if (options.isHeld?.()) return;
    intent.leave();
  };

  /**
   * The pointer left `from`. With the other element in place, it may be on its way there across
   * the gap between the two: keep the overlay open while it stays inside the safe area (WCAG
   * 1.4.13, hoverable). Closing at once would remove the content before the pointer reaches it.
   */
  function leave(from: "trigger" | "content", event: HoverPointerEvent): void {
    stopGrace();
    waiting = false;
    const trigger = options.getTrigger();
    const content = options.getContent();
    const target = from === "trigger" ? content : trigger;
    if (!options.isOpen() || !trigger || !content || !target) {
      finishLeave();
      return;
    }
    const side = options.getSide();
    const targetSide = from === "trigger" ? side : opposite[side];
    const exit = { x: event.clientX, y: event.clientY };
    const doc = options.getDocument();
    const stopPolygon = trackSafePolygon(doc, {
      getPolygon: () => {
        const rect = target.getBoundingClientRect();
        return getSafePolygon(
          exit,
          { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
          targetSide,
        );
      },
      isInsideFloating: (_point, move) => target.contains(move.target as Node | null),
      onLeave: () => {
        stopGrace();
        finishLeave();
      },
    });
    // A pointer that leaves the window sends no more moves, so the polygon would wait forever.
    const root = doc.documentElement;
    const onWindowLeave = (): void => {
      stopGrace();
      finishLeave();
    };
    root.addEventListener("pointerleave", onWindowLeave);
    stopGraceTracking = () => {
      stopPolygon();
      root.removeEventListener("pointerleave", onWindowLeave);
    };
  }

  /** Closes an open overlay that was disabled after it opened, so enabling it later does not bring it back. */
  const closeWhenDisabled = (): void => {
    if (!options.isDisabled()) return;
    cancelPending();
    stopGrace();
    if (options.isRequested()) options.close();
  };

  const releasePointer = (): void => {
    pointerIsDown = false;
    removePointerRelease?.();
    removePointerRelease = null;
  };

  const scheduleOpen = (): void => {
    if (options.isDisabled()) return;
    if (options.isOpen()) {
      // Back from the content, or jitter: drop the pending close and keep it open.
      intent.cancel();
      return;
    }
    waiting = waiting || options.getOpenDelay() > 0;
    intent.enter();
  };

  return {
    pointerEnter(event) {
      if (isTouch(event)) return;
      stopGrace();
      pointerInside = true;
      scheduleOpen();
    },
    pointerLeave(event) {
      if (isTouch(event)) return;
      leave("trigger", event);
    },
    pointerDown(event) {
      pointerIsDown = true;
      // The press is over when the pointer is released, wherever that is. A touch tap is the
      // exception: the browser focuses the control after `pointerup`, so the press lasts until
      // the `click`. A keystroke also ends it, so keyboard focus is never mistaken for a press.
      const doc = options.getDocument();
      const touch = isTouch(event);
      const onPointerUp = () => {
        if (!touch) releasePointer();
      };
      removePointerRelease?.();
      doc.addEventListener("pointerup", onPointerUp, true);
      doc.addEventListener("pointercancel", releasePointer, true);
      doc.addEventListener("click", releasePointer, true);
      doc.addEventListener("keydown", releasePointer, true);
      removePointerRelease = () => {
        doc.removeEventListener("pointerup", onPointerUp, true);
        doc.removeEventListener("pointercancel", releasePointer, true);
        doc.removeEventListener("click", releasePointer, true);
        doc.removeEventListener("keydown", releasePointer, true);
      };
      if (options.closesOnPress()) {
        cancelPending();
        stopGrace();
        options.close();
      }
    },
    keyDown(event) {
      // An open overlay is closed by its dismissable layer. This drops one that is still waiting.
      if (event.key === "Escape") cancelPending();
    },
    contentPointerEnter() {
      stopGrace();
      pointerInside = true;
      intent.cancel();
    },
    contentPointerLeave(event) {
      if (isTouch(event)) return;
      leave("content", event);
    },
    setTriggerMounted(mounted) {
      if (mounted) {
        unsubscribe ??= options.subscribe(closeWhenDisabled);
        return;
      }
      cancelPending();
      stopGrace();
      releasePointer();
      pointerInside = false;
      unsubscribe?.();
      unsubscribe = null;
    },
    stopGrace,
    openNow() {
      cancelPending();
      options.open(true);
    },
    scheduleOpen,
    scheduleClose() {
      waiting = false;
      intent.leave();
    },
    closeNow() {
      cancelPending();
      stopGrace();
      options.close();
    },
    keepOpen() {
      intent.cancel();
    },
    isPointerInside: () => pointerInside,
    isPressing: () => pointerIsDown,
  };
}
