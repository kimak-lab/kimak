import { resolveControllable } from "../platform/controllable.js";
import { getOwnerDocument } from "../platform/dom.js";
import { createHoverController } from "../hover/hover.controller.js";
import { createServiceLookup } from "../hover/hover.registry.js";
import type { HoverFocusEvent, HoverKeyEvent, HoverPointerEvent } from "../hover/hover.types.js";
import { isHoverCardOpen, type HoverCardService } from "./hover-card.machine.js";
import { hoverCardDefaults } from "./hover-card.types.js";

/** The slice of a DOM pointer event the hover card handlers read. */
export type HoverCardPointerEvent = HoverPointerEvent;

/** The slice of a DOM keyboard event the trigger handler reads. */
export type HoverCardKeyEvent = HoverKeyEvent;

/** The slice of a DOM focus event the blur handlers read. */
export type HoverCardFocusEvent = HoverFocusEvent;

/**
 * What the trigger and the content do with the pointer, the keyboard focus, and the clock. It
 * belongs to one hover card service. See {@link getHoverCardHover}.
 */
export interface HoverCardHover {
  /** The pointer entered the trigger: opens after the open delay (not for touch). */
  pointerEnter: (event: HoverCardPointerEvent) => void;
  /** The pointer left the trigger: closes after the close delay unless it heads for the content. */
  pointerLeave: (event: HoverCardPointerEvent) => void;
  /** The trigger was pressed: remembers the press, and drops an open that is still waiting. It never closes. */
  pointerDown: (event: HoverCardPointerEvent) => void;
  /** The trigger got focus: opens after the open delay, unless the focus follows a pointer press. */
  focus: () => void;
  /** The trigger lost focus: closes after the close delay once focus and the pointer are away from the card. */
  blur: (event: HoverCardFocusEvent) => void;
  /** A key went down on the trigger: Escape drops an open that is still waiting for its delay. */
  keyDown: (event: HoverCardKeyEvent) => void;
  /** The pointer entered the content: keeps the card open. */
  contentPointerEnter: () => void;
  /** The pointer left the content: closes after the close delay unless it heads for the trigger. */
  contentPointerLeave: (event: HoverCardPointerEvent) => void;
  /** The content was pressed: the card stays open while the pointer is dragged out, for example to select text. */
  contentPointerDown: () => void;
  /** Focus moved into the content. Called by `trackHoverCard`, which listens to `focusin`. */
  contentFocusIn: () => void;
  /** Focus left an element of the content. Called by `trackHoverCard`, which listens to `focusout`. */
  contentFocusOut: (event: HoverCardFocusEvent) => void;
  /** Forgets that focus was in the content, without closing. Called when the content goes away. */
  resetContentFocus: () => void;
  /** Reports that the trigger is in the DOM (`true`) or gone (`false`). Wired to the trigger ref. */
  setTriggerMounted: (mounted: boolean) => void;
  /** Stops watching the pointer on its way between the trigger and the content. */
  stopGrace: () => void;
}

/**
 * Returns the hover controller of a hover card service, creating it on first use.
 *
 * It lives in a `WeakMap` keyed by the service, not in the adapter and not in `connect()`'s
 * closure: `connect()` runs on every render, while the controller holds timers, a pointer tracker,
 * and the focus state that must survive re-renders. The service is the one object that exists
 * exactly as long as the card, in every adapter, so `connect()` and `trackHoverCard()` reach the
 * same controller as long as they receive the same service. The timers stop when the trigger
 * leaves the DOM (the trigger's ref reports it), so nothing needs an adapter effect.
 *
 * @example
 * ```ts
 * const hover = getHoverCardHover(service);
 * trigger.addEventListener("pointerenter", (event) => hover.pointerEnter(event));
 * ```
 */
export const getHoverCardHover: (service: HoverCardService) => HoverCardHover =
  createServiceLookup(createHoverCardHover);

function createHoverCardHover(service: HoverCardService): HoverCardHover {
  const snapshot = () => service.getSnapshot();
  const isOpen = () => isHoverCardOpen(snapshot().context, snapshot().props);

  // Focus on the trigger and focus inside the content each keep the card open. A press on the
  // content does too while the pointer is dragged out of it (selecting text).
  let triggerFocused = false;
  let contentFocused = false;
  let contentPressed = false;
  let removeContentRelease: (() => void) | null = null;
  // A trigger that was removed can still report a late `blur`. It must not start a timer.
  let triggerMounted = false;

  const isHeld = () => triggerFocused || contentFocused || contentPressed;

  const controller = createHoverController({
    isOpen,
    isRequested: () => resolveControllable(snapshot().props.open, snapshot().context.open),
    isDisabled: () => Boolean(snapshot().props.disabled),
    getSide: () => {
      const { context, props } = snapshot();
      return context.position?.side ?? props.side ?? hoverCardDefaults.side;
    },
    getOpenDelay: () => snapshot().props.openDelay ?? hoverCardDefaults.openDelay,
    getCloseDelay: () => snapshot().props.closeDelay ?? hoverCardDefaults.closeDelay,
    // The user is following the link: the card goes away with the navigation, not with the press.
    closesOnPress: () => false,
    getDocument: () => getOwnerDocument(snapshot().props.getRootNode),
    getTrigger: () => service.refs.trigger,
    getContent: () => service.refs.content,
    subscribe: (listener) => service.subscribe(listener),
    open: () => {
      service.send({ type: "OPEN" });
    },
    close: () => {
      service.send({ type: "CLOSE" });
    },
    isHeld,
  });

  /** Schedules the close once neither the pointer nor focus is on the trigger or the card. */
  const settle = (): void => {
    if (!triggerMounted || isHeld() || controller.isPointerInside()) return;
    controller.scheduleClose();
  };

  const isInside = (target: EventTarget | null | undefined): boolean => {
    const node = target as Node | null | undefined;
    if (!node) return false;
    return Boolean(service.refs.trigger?.contains(node) || service.refs.content?.contains(node));
  };

  const releaseContentPress = (): void => {
    removeContentRelease?.();
    removeContentRelease = null;
    if (!contentPressed) return;
    contentPressed = false;
    settle();
  };

  return {
    pointerEnter: controller.pointerEnter,
    pointerLeave: controller.pointerLeave,
    pointerDown(event) {
      controller.pointerDown(event);
      // The user is acting on the link, so an opening that has not happened yet is moot.
      if (!isOpen()) controller.keepOpen();
    },
    focus() {
      // Focus that follows a press is not keyboard focus: the user is clicking, not navigating.
      if (controller.isPressing() || snapshot().props.disabled) return;
      triggerFocused = true;
      controller.scheduleOpen();
    },
    blur(event) {
      triggerFocused = false;
      // Focus that moves into the card (`focusin` on the content reports it) keeps it open.
      if (isInside(event.relatedTarget)) return;
      settle();
    },
    keyDown: controller.keyDown,
    contentPointerEnter: controller.contentPointerEnter,
    contentPointerLeave: controller.contentPointerLeave,
    contentPointerDown() {
      contentPressed = true;
      // A close that is already pending must not pull the card away from under the pointer.
      controller.keepOpen();
      removeContentRelease?.();
      const doc = getOwnerDocument(snapshot().props.getRootNode);
      doc.addEventListener("pointerup", releaseContentPress, true);
      doc.addEventListener("pointercancel", releaseContentPress, true);
      removeContentRelease = () => {
        doc.removeEventListener("pointerup", releaseContentPress, true);
        doc.removeEventListener("pointercancel", releaseContentPress, true);
      };
    },
    contentFocusIn() {
      contentFocused = true;
      controller.keepOpen();
    },
    contentFocusOut(event) {
      const next = event.relatedTarget as Node | null | undefined;
      contentFocused = Boolean(next && service.refs.content?.contains(next));
      if (contentFocused || isInside(next)) return;
      settle();
    },
    resetContentFocus() {
      contentFocused = false;
    },
    setTriggerMounted(mounted) {
      triggerMounted = mounted;
      controller.setTriggerMounted(mounted);
      if (mounted) return;
      triggerFocused = false;
      contentFocused = false;
      contentPressed = false;
      removeContentRelease?.();
      removeContentRelease = null;
    },
    stopGrace: controller.stopGrace,
  };
}
