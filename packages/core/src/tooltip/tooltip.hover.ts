import { getOwnerDocument } from "../platform/dom.js";
import { resolveControllable } from "../platform/controllable.js";
import { createHoverController } from "../hover/hover.controller.js";
import { createServiceLookup } from "../hover/hover.registry.js";
import type { HoverKeyEvent, HoverPointerEvent } from "../hover/hover.types.js";
import { isTooltipOpen, type TooltipService } from "./tooltip.machine.js";
import { tooltipDefaults } from "./tooltip.types.js";

/** The slice of a DOM pointer event the tooltip handlers read. */
export type TooltipPointerEvent = HoverPointerEvent;

/** The slice of a DOM keyboard event the trigger handler reads. */
export type TooltipKeyEvent = HoverKeyEvent;

/**
 * What the trigger and the content do with the pointer, the keyboard focus, and the clock. It
 * belongs to one tooltip service. See {@link getTooltipHover}.
 */
export interface TooltipHover {
  /** The pointer entered the trigger: opens after the open delay (not for touch). */
  pointerEnter: (event: TooltipPointerEvent) => void;
  /** The pointer left the trigger: closes after the close delay unless it heads for the content. */
  pointerLeave: (event: TooltipPointerEvent) => void;
  /** The trigger was pressed: closes the tooltip when `closeOnPointerDown`, and remembers the press. */
  pointerDown: (event: TooltipPointerEvent) => void;
  /** The trigger got focus: opens at once, unless the focus follows a pointer press. */
  focus: () => void;
  /** The trigger lost focus: closes. */
  blur: () => void;
  /** A key went down on the trigger: Escape drops an open that is still waiting for its delay. */
  keyDown: (event: TooltipKeyEvent) => void;
  /** The pointer entered the content: keeps the tooltip open. */
  contentPointerEnter: () => void;
  /** The pointer left the content: closes after the close delay unless it heads for the trigger. */
  contentPointerLeave: (event: TooltipPointerEvent) => void;
  /** Reports that the trigger is in the DOM (`true`) or gone (`false`). Wired to the trigger ref. */
  setTriggerMounted: (mounted: boolean) => void;
  /** Stops watching the pointer on its way between the trigger and the content. */
  stopGrace: () => void;
}

/**
 * Returns the hover controller of a tooltip service, creating it on first use.
 *
 * It lives in a `WeakMap` keyed by the service, not in the adapter and not in `connect()`'s
 * closure: `connect()` runs on every render, while the controller holds timers and a pointer
 * tracker that must survive re-renders. The service is the one object that exists exactly as long
 * as the tooltip, in every adapter, so the same lookup works in React, Vue, and Svelte and the
 * entry is collected with the service. The timers stop when the trigger leaves the DOM (the
 * trigger's ref reports it), so nothing needs an adapter effect.
 *
 * @example
 * ```ts
 * const hover = getTooltipHover(service);
 * trigger.addEventListener("pointerenter", (event) => hover.pointerEnter(event));
 * ```
 */
export const getTooltipHover: (service: TooltipService) => TooltipHover =
  createServiceLookup(createTooltipHover);

function createTooltipHover(service: TooltipService): TooltipHover {
  const snapshot = () => service.getSnapshot();

  const resolveOpenDelay = (): number => {
    const { props } = snapshot();
    if (props.group?.shouldSkipDelay()) return 0;
    return props.openDelay ?? props.group?.openDelay ?? tooltipDefaults.openDelay;
  };
  const resolveCloseDelay = (): number => {
    const { props } = snapshot();
    return props.closeDelay ?? props.group?.closeDelay ?? tooltipDefaults.closeDelay;
  };

  const controller = createHoverController({
    isOpen: () => isTooltipOpen(snapshot().context, snapshot().props),
    isRequested: () => resolveControllable(snapshot().props.open, snapshot().context.open),
    isDisabled: () => Boolean(snapshot().props.disabled),
    getSide: () => {
      const { context, props } = snapshot();
      return context.position?.side ?? props.side ?? tooltipDefaults.side;
    },
    getOpenDelay: resolveOpenDelay,
    getCloseDelay: resolveCloseDelay,
    closesOnPress: () => snapshot().props.closeOnPointerDown ?? tooltipDefaults.closeOnPointerDown,
    getDocument: () => getOwnerDocument(snapshot().props.getRootNode),
    getTrigger: () => service.refs.trigger,
    getContent: () => service.refs.content,
    subscribe: (listener) => service.subscribe(listener),
    open: (instant) => {
      service.send({ type: "OPEN", instant });
    },
    close: () => {
      service.send({ type: "CLOSE" });
    },
  });

  return {
    pointerEnter: controller.pointerEnter,
    pointerLeave: controller.pointerLeave,
    pointerDown: controller.pointerDown,
    focus() {
      // Focus that follows a press is not keyboard focus: the user is clicking, not navigating.
      if (controller.isPressing() || snapshot().props.disabled) return;
      controller.openNow();
    },
    blur: controller.closeNow,
    keyDown: controller.keyDown,
    contentPointerEnter: controller.contentPointerEnter,
    contentPointerLeave: controller.contentPointerLeave,
    setTriggerMounted: controller.setTriggerMounted,
    stopGrace: controller.stopGrace,
  };
}
