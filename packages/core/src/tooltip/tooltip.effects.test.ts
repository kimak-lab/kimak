// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { identityPropTypes } from "../normalize.js";
import { resetDismissStack } from "../platform/dismiss.js";
import { connectTooltip } from "./tooltip.connect.js";
import { trackTooltip } from "./tooltip.effects.js";
import { createTooltipGroup, type TooltipGroup } from "./tooltip.group.js";
import { createTooltipMachine, isTooltipOpen } from "./tooltip.machine.js";
import type { TooltipProps } from "./tooltip.types.js";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

function rect({ x, y, width, height }: Box): DOMRect {
  return {
    x,
    y,
    width,
    height,
    left: x,
    top: y,
    right: x + width,
    bottom: y + height,
    toJSON: () => ({}),
  };
}

const TRIGGER_BOX: Box = { x: 100, y: 100, width: 50, height: 20 };
const CONTENT_BOX: Box = { x: 90, y: 60, width: 70, height: 30 };

let counter = 0;
/** Stops the effects and the hover controllers of every tooltip a test left behind. */
const stoppers: Array<() => void> = [];

/**
 * Renders a tooltip the way an adapter does: the trigger is always there, the positioner and the
 * content are rendered while the tooltip is open (the portal), the trigger props drive the DOM
 * events, and `trackTooltip` runs while open and stops when it closes.
 */
function mount(
  props: TooltipProps = {},
  options: { group?: TooltipGroup; page?: HTMLElement } = {},
) {
  const service = createTooltipMachine({ id: `tip-${counter++}`, group: options.group, ...props });
  const api = () => connectTooltip(service, identityPropTypes);
  const host = options.page ?? document.body;

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.textContent = "Trigger";
  trigger.getBoundingClientRect = () => rect(TRIGGER_BOX);
  host.append(trigger);

  let positioner: HTMLElement | null = null;
  let content: HTMLElement | null = null;
  let stop: (() => void) | null = null;

  const bind = (element: HTMLElement, getProps: () => Record<string, unknown>) => {
    const call = (name: string, event: unknown) => {
      const handler = getProps()[name] as ((event: unknown) => void) | undefined;
      handler?.(event);
    };
    element.addEventListener("pointerenter", (event) => call("onPointerEnter", event));
    element.addEventListener("pointerleave", (event) => call("onPointerLeave", event));
    element.addEventListener("pointerdown", (event) => call("onPointerDown", event));
    element.addEventListener("focus", (event) => call("onFocus", event));
    element.addEventListener("blur", (event) => call("onBlur", event));
    element.addEventListener("keydown", (event) => call("onKeyDown", event));
  };
  bind(trigger, () => api().getTriggerProps());
  (api().getTriggerProps().ref as (node: HTMLElement | null) => void)(trigger);

  const render = () => {
    const open = isTooltipOpen(service.getSnapshot().context, service.getSnapshot().props);
    if (open && !positioner) {
      positioner = document.createElement("div");
      positioner.getBoundingClientRect = () => rect(CONTENT_BOX);
      content = document.createElement("div");
      content.getBoundingClientRect = () => rect(CONTENT_BOX);
      positioner.append(content);
      document.body.append(positioner);
      const contentProps = () => api().getContentProps();
      content.addEventListener("pointerenter", (event) =>
        (contentProps().onPointerEnter as (event: unknown) => void)(event),
      );
      content.addEventListener("pointerleave", (event) =>
        (contentProps().onPointerLeave as (event: unknown) => void)(event),
      );
      (api().getPositionerProps().ref as (node: HTMLElement | null) => void)(positioner);
      (contentProps().ref as (node: HTMLElement | null) => void)(content);
      stop = trackTooltip(service);
    } else if (!open && positioner) {
      stop?.();
      stop = null;
      (api().getContentProps().ref as (node: HTMLElement | null) => void)(null);
      positioner.remove();
      positioner = null;
      content = null;
    }
  };
  service.subscribe(render);
  render();
  stoppers.push(() => {
    stop?.();
    stop = null;
  });

  return {
    service,
    trigger,
    api,
    content: () => content,
    isOpen: () => api().open,
    isTracking: () => stop !== null,
    unmountTrigger: async () => {
      (api().getTriggerProps().ref as (node: HTMLElement | null) => void)(null);
      trigger.remove();
      await Promise.resolve();
    },
  };
}

type Mounted = ReturnType<typeof mount>;

function pointer(
  type: string,
  target: EventTarget,
  init: { pointerType?: string; x?: number; y?: number } = {},
): void {
  const event = new MouseEvent(type, {
    bubbles: type !== "pointerenter" && type !== "pointerleave",
    cancelable: true,
    composed: true,
    clientX: init.x ?? 0,
    clientY: init.y ?? 0,
  });
  Object.defineProperty(event, "pointerType", { value: init.pointerType ?? "mouse" });
  target.dispatchEvent(event);
}

const enter = (tip: Mounted, pointerType?: string) =>
  pointer("pointerenter", tip.trigger, { pointerType });
const leave = (tip: Mounted, x = 125, y = 120) => pointer("pointerleave", tip.trigger, { x, y });
/** The pointer leaves through the edge facing away from the content and keeps going. */
const leaveAway = (tip: Mounted, x = 125) => {
  leave(tip, x, 120);
  pointer("pointermove", document, { x, y: 220 });
};

function key(name: string, target: Element = document.body): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

function scroll(target: EventTarget): void {
  target.dispatchEvent(new Event("scroll", { bubbles: false }));
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  while (stoppers.length > 0) stoppers.pop()?.();
  resetDismissStack();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("trackTooltip: opening", () => {
  it("opens after openDelay and a leave before it cancels", () => {
    const tip = mount({ openDelay: 500 });
    enter(tip);
    vi.advanceTimersByTime(499);
    expect(tip.isOpen()).toBe(false);
    leave(tip);
    vi.advanceTimersByTime(1000);
    expect(tip.isOpen()).toBe(false);

    enter(tip);
    vi.advanceTimersByTime(500);
    expect(tip.isOpen()).toBe(true);
    expect(tip.api().getContentProps()["data-state"]).toBe("open");
    expect(tip.api().getContentProps()["data-instant"]).toBeUndefined();
  });

  it("opens after 700 ms when openDelay is not set", () => {
    const tip = mount();
    enter(tip);
    vi.advanceTimersByTime(699);
    expect(tip.isOpen()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(tip.isOpen()).toBe(true);
  });

  it("opens at once with an openDelay of 0, as an instant opening", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    expect(tip.isOpen()).toBe(true);
    expect(tip.api().getContentProps()["data-state"]).toBe("open");
    expect(tip.api().getContentProps()["data-instant"]).toBe("");
  });

  it("closes after closeDelay", () => {
    const tip = mount({ openDelay: 0, closeDelay: 200 });
    enter(tip);
    expect(tip.isOpen()).toBe(true);
    leaveAway(tip);
    vi.advanceTimersByTime(199);
    expect(tip.isOpen()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(tip.isOpen()).toBe(false);
  });

  it("closes at once on leave without a closeDelay", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    leaveAway(tip);
    expect(tip.isOpen()).toBe(false);
  });

  it("does not wait for the delay when it opens through keyboard focus", () => {
    const tip = mount();
    tip.trigger.focus();
    expect(tip.isOpen()).toBe(true);
    expect(tip.api().getContentProps()["data-state"]).toBe("open");
    expect(tip.api().getContentProps()["data-instant"]).toBe("");
    expect(tip.api().getTriggerProps()["aria-describedby"]).toBe(tip.api().getContentProps().id);
  });

  it("does not open on focus that follows a pointer press, and opens on the next keyboard focus", () => {
    const tip = mount();
    pointer("pointerdown", tip.trigger);
    tip.trigger.focus();
    expect(tip.isOpen()).toBe(false);
    pointer("pointerup", document);
    tip.trigger.blur();
    tip.trigger.focus();
    expect(tip.isOpen()).toBe(true);
  });

  it("does not open on the focus that follows a touch tap, and opens on the next keyboard focus", () => {
    const tip = mount();
    pointer("pointerdown", tip.trigger, { pointerType: "touch" });
    pointer("pointerup", document, { pointerType: "touch" });
    // The browser focuses the control after `pointerup` and before `click`.
    tip.trigger.focus();
    expect(tip.isOpen()).toBe(false);
    document.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    tip.trigger.blur();
    key("Tab");
    tip.trigger.focus();
    expect(tip.isOpen()).toBe(true);
  });

  it("does not open on hover for a touch pointer", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip, "touch");
    vi.advanceTimersByTime(2000);
    expect(tip.isOpen()).toBe(false);
  });

  it("opens for a pen pointer", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip, "pen");
    expect(tip.isOpen()).toBe(true);
  });
});

describe("trackTooltip: closing", () => {
  it("closes on Escape and keeps focus on the trigger", () => {
    const tip = mount();
    tip.trigger.focus();
    expect(tip.isOpen()).toBe(true);
    const event = key("Escape", tip.trigger);
    expect(tip.isOpen()).toBe(false);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(tip.trigger);
  });

  it("ignores Escape when closeOnEscape is false", () => {
    const tip = mount({ closeOnEscape: false });
    tip.trigger.focus();
    key("Escape", tip.trigger);
    expect(tip.isOpen()).toBe(true);
  });

  it("drops an open that is still waiting for its delay on Escape", () => {
    const tip = mount();
    enter(tip);
    key("Escape", tip.trigger);
    vi.advanceTimersByTime(2000);
    expect(tip.isOpen()).toBe(false);
  });

  it("closes on blur", () => {
    const tip = mount();
    tip.trigger.focus();
    tip.trigger.blur();
    expect(tip.isOpen()).toBe(false);
  });

  it("closes when the trigger is pressed", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    expect(tip.isOpen()).toBe(true);
    pointer("pointerdown", tip.trigger);
    expect(tip.isOpen()).toBe(false);
  });

  it("drops a pending open when the trigger is pressed", () => {
    const tip = mount();
    enter(tip);
    pointer("pointerdown", tip.trigger);
    vi.advanceTimersByTime(2000);
    expect(tip.isOpen()).toBe(false);
  });

  it("stays open when the trigger is pressed and closeOnPointerDown is false", () => {
    const tip = mount({ openDelay: 0, closeOnPointerDown: false });
    enter(tip);
    pointer("pointerdown", tip.trigger);
    expect(tip.isOpen()).toBe(true);
  });

  it("closes on a press outside the trigger and the content", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    pointer("pointerdown", document.body);
    expect(tip.isOpen()).toBe(false);
  });

  it("does not close on a press inside the content", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    pointer("pointerdown", tip.content() as HTMLElement);
    expect(tip.isOpen()).toBe(true);
  });

  it("closes when an ancestor of the trigger scrolls it away", () => {
    const scroller = document.createElement("div");
    document.body.append(scroller);
    const tip = mount({ openDelay: 0 }, { page: scroller });
    enter(tip);
    scroll(scroller);
    // The trigger did not move (focus scrolled it into view before the tooltip opened).
    expect(tip.isOpen()).toBe(true);

    tip.trigger.getBoundingClientRect = () => rect({ ...TRIGGER_BOX, y: TRIGGER_BOX.y - 40 });
    scroll(scroller);
    expect(tip.isOpen()).toBe(false);
  });

  it("ignores the scroll of an element that does not contain the trigger", () => {
    const other = document.createElement("div");
    document.body.append(other);
    const tip = mount({ openDelay: 0 });
    enter(tip);
    tip.trigger.getBoundingClientRect = () => rect({ ...TRIGGER_BOX, y: 0 });
    scroll(other);
    expect(tip.isOpen()).toBe(true);
  });

  it("closes when the document scrolls the trigger", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    tip.trigger.getBoundingClientRect = () => rect({ ...TRIGGER_BOX, y: 0 });
    scroll(document);
    expect(tip.isOpen()).toBe(false);
  });

  it("stops listening once it is closed", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    leaveAway(tip);
    expect(tip.isTracking()).toBe(false);
    const send = vi.spyOn(tip.service, "send");
    key("Escape");
    scroll(document);
    expect(send).not.toHaveBeenCalled();
  });
});

describe("trackTooltip: hoverable content", () => {
  it("stays open while the pointer crosses the gap onto the content", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    // The content sits above the trigger (side top) with a gap of 10px.
    leave(tip, 125, 100);
    pointer("pointermove", document, { x: 125, y: 96 });
    pointer("pointermove", document, { x: 125, y: 92 });
    expect(tip.isOpen()).toBe(true);
    pointer("pointermove", tip.content() as HTMLElement, { x: 125, y: 80 });
    pointer("pointerenter", tip.content() as HTMLElement, { x: 125, y: 80 });
    expect(tip.isOpen()).toBe(true);
  });

  it("closes when the pointer leaves the safe area without reaching the content", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    leave(tip, 125, 100);
    pointer("pointermove", document, { x: 300, y: 160 });
    expect(tip.isOpen()).toBe(false);
  });

  it("closes when the pointer leaves the window on its way to the content", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    leave(tip, 125, 100);
    document.documentElement.dispatchEvent(new Event("pointerleave"));
    expect(tip.isOpen()).toBe(false);
  });

  it("closes after leaving the content for the page", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    leave(tip, 125, 100);
    pointer("pointermove", tip.content() as HTMLElement, { x: 125, y: 80 });
    pointer("pointerenter", tip.content() as HTMLElement);
    pointer("pointerleave", tip.content() as HTMLElement, { x: 125, y: 59 });
    pointer("pointermove", document, { x: 125, y: 20 });
    expect(tip.isOpen()).toBe(false);
  });

  it("stays open while the pointer returns from the content to the trigger", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    leave(tip, 125, 100);
    pointer("pointermove", tip.content() as HTMLElement, { x: 125, y: 80 });
    pointer("pointerenter", tip.content() as HTMLElement);
    pointer("pointerleave", tip.content() as HTMLElement, { x: 125, y: 89 });
    pointer("pointermove", document, { x: 125, y: 95 });
    expect(tip.isOpen()).toBe(true);
    pointer("pointermove", tip.trigger, { x: 125, y: 105 });
    enter(tip);
    expect(tip.isOpen()).toBe(true);
  });

  it("keeps a pending close away when the pointer reaches the content within closeDelay", () => {
    const tip = mount({ openDelay: 0, closeDelay: 300 });
    enter(tip);
    leave(tip, 125, 100);
    pointer("pointermove", tip.content() as HTMLElement, { x: 125, y: 80 });
    pointer("pointerenter", tip.content() as HTMLElement);
    vi.advanceTimersByTime(2000);
    expect(tip.isOpen()).toBe(true);
  });
});

describe("trackTooltip: disabled", () => {
  it("never opens by hover, focus, or setOpen while disabled", () => {
    const tip = mount({ disabled: true, openDelay: 0 });
    enter(tip);
    tip.trigger.focus();
    tip.api().setOpen(true);
    vi.advanceTimersByTime(2000);
    expect(tip.isOpen()).toBe(false);
  });

  it("closes an open tooltip when it becomes disabled, and does not return when enabled", () => {
    const onOpenChange = vi.fn();
    const tip = mount({ openDelay: 0, onOpenChange });
    enter(tip);
    expect(tip.isOpen()).toBe(true);
    tip.service.setProps({ ...tip.service.getSnapshot().props, disabled: true });
    tip.service.flush();
    expect(tip.isOpen()).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    tip.service.setProps({ ...tip.service.getSnapshot().props, disabled: false });
    tip.service.flush();
    expect(tip.isOpen()).toBe(false);
  });

  it("requests a close from a controlled parent when it becomes disabled", () => {
    const onOpenChange = vi.fn();
    const tip = mount({ open: true, onOpenChange });
    expect(tip.isOpen()).toBe(true);
    tip.service.setProps({ ...tip.service.getSnapshot().props, disabled: true });
    tip.service.flush();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("trackTooltip: cleanup", () => {
  it("leaves no timers once the trigger unmounts", async () => {
    const tip = mount({ openDelay: 500, closeDelay: 500 });
    enter(tip);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    await tip.unmountTrigger();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leaves no timers after a leave with a closeDelay and an unmount", async () => {
    const tip = mount({ openDelay: 0, closeDelay: 500 });
    enter(tip);
    leaveAway(tip);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    await tip.unmountTrigger();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops watching the pointer between the trigger and the content when it unmounts", async () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    leave(tip, 125, 100);
    const remove = vi.spyOn(document, "removeEventListener");
    await tip.unmountTrigger();
    expect(remove).toHaveBeenCalledWith("pointermove", expect.any(Function));
  });

  it("removes the document listeners when the tooltip closes", () => {
    const tip = mount({ openDelay: 0 });
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    enter(tip);
    expect(add).toHaveBeenCalledWith("scroll", expect.any(Function), expect.anything());
    tip.api().setOpen(false);
    expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function), expect.anything());
  });

  it("measures the placement and passes it on as the position", () => {
    const tip = mount({ openDelay: 0 });
    enter(tip);
    const { position } = tip.service.getSnapshot().context;
    expect(position?.side).toBe("top");
    expect(tip.api().getContentProps()["data-side"]).toBe("top");
  });
});

describe("trackTooltip: group", () => {
  it("opens the next tooltip at once within the skip window, and not after it", () => {
    const group = createTooltipGroup({ openDelay: 500, skipDelay: 300 });
    const first = mount({}, { group });
    const second = mount({}, { group });

    enter(first);
    vi.advanceTimersByTime(500);
    expect(first.isOpen()).toBe(true);

    leaveAway(first);
    expect(first.isOpen()).toBe(false);

    vi.advanceTimersByTime(299);
    enter(second);
    expect(second.isOpen()).toBe(true);
    expect(second.api().getContentProps()["data-state"]).toBe("open");
    expect(second.api().getContentProps()["data-instant"]).toBe("");

    leaveAway(second);
    expect(second.isOpen()).toBe(false);

    vi.advanceTimersByTime(300);
    enter(second);
    expect(second.isOpen()).toBe(false);
    vi.advanceTimersByTime(500);
    expect(second.isOpen()).toBe(true);
    expect(second.api().getContentProps()["data-state"]).toBe("open");
    expect(second.api().getContentProps()["data-instant"]).toBeUndefined();
  });

  it("opens the next tooltip at once while another one is still open", () => {
    const group = createTooltipGroup({ openDelay: 500 });
    const first = mount({}, { group });
    const second = mount({}, { group });
    first.trigger.focus();
    expect(first.isOpen()).toBe(true);
    enter(second);
    expect(second.isOpen()).toBe(true);
  });

  it("keeps only one tooltip of a group open", () => {
    const group = createTooltipGroup();
    const first = mount({ openDelay: 0 }, { group });
    const second = mount({ openDelay: 0 }, { group });
    enter(first);
    expect(first.isOpen()).toBe(true);
    enter(second);
    expect(second.isOpen()).toBe(true);
    expect(first.isOpen()).toBe(false);
  });

  it("does not close a tooltip of another group", () => {
    const first = mount({ openDelay: 0 }, { group: createTooltipGroup() });
    const second = mount({ openDelay: 0 }, { group: createTooltipGroup() });
    enter(first);
    enter(second);
    expect(first.isOpen()).toBe(true);
    expect(second.isOpen()).toBe(true);
  });

  it("uses the delays of the group unless the tooltip sets its own", () => {
    const group = createTooltipGroup({ openDelay: 100, closeDelay: 50 });
    const grouped = mount({}, { group });
    const own = mount({ openDelay: 400 }, { group: createTooltipGroup({ openDelay: 100 }) });

    enter(grouped);
    vi.advanceTimersByTime(100);
    expect(grouped.isOpen()).toBe(true);
    leaveAway(grouped);
    expect(grouped.isOpen()).toBe(true);
    vi.advanceTimersByTime(50);
    expect(grouped.isOpen()).toBe(false);

    enter(own);
    vi.advanceTimersByTime(399);
    expect(own.isOpen()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(own.isOpen()).toBe(true);
  });

  it("works without a group, with its own delays", () => {
    const first = mount({ openDelay: 100 });
    const second = mount({ openDelay: 100 });
    enter(first);
    vi.advanceTimersByTime(100);
    leaveAway(first);
    enter(second);
    expect(second.isOpen()).toBe(false);
    vi.advanceTimersByTime(100);
    expect(second.isOpen()).toBe(true);
  });
});

describe("createTooltipGroup", () => {
  it("closes the previous member when another one claims the group", () => {
    const group = createTooltipGroup();
    const closeFirst = vi.fn();
    const closeSecond = vi.fn();
    const releaseFirst = group.claim(closeFirst);
    const releaseSecond = group.claim(closeSecond);
    expect(closeFirst).toHaveBeenCalledTimes(1);
    expect(closeSecond).not.toHaveBeenCalled();
    releaseFirst();
    releaseSecond();
    releaseSecond();
  });

  it("skips the delay while a member is claimed and for the skip window after the last release", () => {
    const group = createTooltipGroup({ skipDelay: 200 });
    expect(group.shouldSkipDelay()).toBe(false);
    const release = group.claim(() => {});
    expect(group.shouldSkipDelay()).toBe(true);
    release();
    vi.advanceTimersByTime(199);
    expect(group.shouldSkipDelay()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(group.shouldSkipDelay()).toBe(false);
  });

  it("exposes the delays for tooltips that set none", () => {
    expect(createTooltipGroup({ openDelay: 10, closeDelay: 20 })).toMatchObject({
      openDelay: 10,
      closeDelay: 20,
    });
    expect(createTooltipGroup().openDelay).toBeUndefined();
  });
});
