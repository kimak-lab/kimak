// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { identityPropTypes } from "../normalize.js";
import { resetDismissStack } from "../platform/dismiss.js";
import { connectHoverCard } from "./hover-card.connect.js";
import { trackHoverCard } from "./hover-card.effects.js";
import { createHoverCardMachine, isHoverCardOpen } from "./hover-card.machine.js";
import type { HoverCardProps } from "./hover-card.types.js";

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
// Below the trigger with a gap of 10px: the default side is `bottom`.
const CONTENT_BOX: Box = { x: 90, y: 130, width: 70, height: 30 };

let counter = 0;
/** Stops the effects and the hover controllers of every card a test left behind. */
const stoppers: Array<() => void> = [];

/**
 * Renders a hover card the way an adapter does: the trigger (a link) is always there, the
 * positioner and the content (holding a link) are rendered while the card is open (the portal),
 * the part props drive the DOM events, and `trackHoverCard` runs while open and stops when it
 * closes.
 */
function mount(props: HoverCardProps = {}, options: { page?: HTMLElement } = {}) {
  const service = createHoverCardMachine({ id: `card-${counter++}`, ...props });
  const api = () => connectHoverCard(service, identityPropTypes);
  const host = options.page ?? document.body;

  const trigger = document.createElement("a");
  trigger.href = "/profile";
  trigger.textContent = "Profile";
  trigger.getBoundingClientRect = () => rect(TRIGGER_BOX);
  host.append(trigger);

  const outside = document.createElement("button");
  outside.type = "button";
  outside.textContent = "Outside";
  document.body.append(outside);

  let positioner: HTMLElement | null = null;
  let content: HTMLElement | null = null;
  let link: HTMLAnchorElement | null = null;
  let stop: (() => void) | null = null;

  const bind = (element: HTMLElement, getProps: () => Record<string, unknown>) => {
    const call = (name: string, event: unknown) => {
      const handler = getProps()[name] as ((event: unknown) => void) | undefined;
      handler?.(event);
    };
    element.addEventListener("pointerenter", (event) => call("onPointerEnter", event));
    element.addEventListener("pointerleave", (event) => call("onPointerLeave", event));
    element.addEventListener("pointerdown", (event) => call("onPointerDown", event));
    return call;
  };
  const callTrigger = bind(trigger, () => api().getTriggerProps());
  trigger.addEventListener("focus", (event) => callTrigger("onFocus", event));
  trigger.addEventListener("blur", (event) => callTrigger("onBlur", event));
  trigger.addEventListener("keydown", (event) => callTrigger("onKeyDown", event));
  (api().getTriggerProps().ref as (node: HTMLElement | null) => void)(trigger);

  const render = () => {
    const open = isHoverCardOpen(service.getSnapshot().context, service.getSnapshot().props);
    if (open && !positioner) {
      positioner = document.createElement("div");
      positioner.getBoundingClientRect = () => rect(CONTENT_BOX);
      content = document.createElement("div");
      content.getBoundingClientRect = () => rect(CONTENT_BOX);
      link = document.createElement("a");
      link.href = "/profile/details";
      link.textContent = "Details";
      content.append(link);
      positioner.append(content);
      document.body.append(positioner);
      bind(content, () => api().getContentProps());
      (api().getPositionerProps().ref as (node: HTMLElement | null) => void)(positioner);
      (api().getContentProps().ref as (node: HTMLElement | null) => void)(content);
      stop = trackHoverCard(service);
    } else if (!open && positioner) {
      stop?.();
      stop = null;
      (api().getContentProps().ref as (node: HTMLElement | null) => void)(null);
      positioner.remove();
      positioner = null;
      content = null;
      link = null;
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
    outside,
    api,
    content: () => content,
    link: () => link as HTMLAnchorElement,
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

const enter = (card: Mounted, pointerType?: string) =>
  pointer("pointerenter", card.trigger, { pointerType });
const leave = (card: Mounted, x = 125, y = 120) => pointer("pointerleave", card.trigger, { x, y });
/** The pointer leaves through the edge facing away from the content and keeps going. */
const leaveAway = (card: Mounted, x = 125) => {
  leave(card, x, 100);
  pointer("pointermove", document, { x, y: 20 });
};
/** The pointer enters the content, as the move and the enter events of a real pointer do. */
const enterContent = (card: Mounted, x = 125, y = 145) => {
  const content = card.content() as HTMLElement;
  pointer("pointermove", content, { x, y });
  pointer("pointerenter", content, { x, y });
};
/** The pointer leaves the content through its far edge and keeps going. */
const leaveContentAway = (card: Mounted) => {
  pointer("pointerleave", card.content() as HTMLElement, { x: 125, y: 161 });
  pointer("pointermove", document, { x: 125, y: 300 });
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

describe("trackHoverCard: opening", () => {
  it("opens after openDelay and a leave before it cancels", () => {
    const card = mount({ openDelay: 500 });
    enter(card);
    vi.advanceTimersByTime(499);
    expect(card.isOpen()).toBe(false);
    leave(card);
    vi.advanceTimersByTime(1000);
    expect(card.isOpen()).toBe(false);

    enter(card);
    vi.advanceTimersByTime(500);
    expect(card.isOpen()).toBe(true);
    expect(card.api().getContentProps()["data-state"]).toBe("open");
  });

  it("opens after 700 ms when openDelay is not set", () => {
    const card = mount();
    enter(card);
    vi.advanceTimersByTime(699);
    expect(card.isOpen()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(card.isOpen()).toBe(true);
  });

  it("opens at once with an openDelay of 0", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    expect(card.isOpen()).toBe(true);
  });

  it("closes after closeDelay", () => {
    const card = mount({ openDelay: 0, closeDelay: 200 });
    enter(card);
    expect(card.isOpen()).toBe(true);
    leaveAway(card);
    vi.advanceTimersByTime(199);
    expect(card.isOpen()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.isOpen()).toBe(false);
  });

  it("closes after 300 ms when closeDelay is not set", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    leaveAway(card);
    vi.advanceTimersByTime(299);
    expect(card.isOpen()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.isOpen()).toBe(false);
  });

  it("opens through keyboard focus after the open delay, not at once", () => {
    const card = mount();
    card.trigger.focus();
    expect(card.isOpen()).toBe(false);
    vi.advanceTimersByTime(699);
    expect(card.isOpen()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(card.isOpen()).toBe(true);
    expect(card.api().getContentProps()["data-state"]).toBe("open");
    expect(document.activeElement).toBe(card.trigger);
  });

  it("drops the opening when focus leaves before the delay", () => {
    const card = mount();
    card.trigger.focus();
    vi.advanceTimersByTime(400);
    card.trigger.blur();
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(false);
  });

  it("does not open on focus that follows a pointer press, and opens on the next keyboard focus", () => {
    const card = mount();
    pointer("pointerdown", card.trigger);
    card.trigger.focus();
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(false);
    pointer("pointerup", document);
    card.trigger.blur();
    card.trigger.focus();
    vi.advanceTimersByTime(700);
    expect(card.isOpen()).toBe(true);
  });

  it("does not open on the focus that follows a touch tap, and opens on the next keyboard focus", () => {
    const card = mount();
    pointer("pointerdown", card.trigger, { pointerType: "touch" });
    pointer("pointerup", document, { pointerType: "touch" });
    // The browser focuses the control after `pointerup` and before `click`.
    card.trigger.focus();
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(false);
    document.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    card.trigger.blur();
    key("Tab");
    card.trigger.focus();
    vi.advanceTimersByTime(700);
    expect(card.isOpen()).toBe(true);
  });

  it("does not open on hover for a touch pointer", () => {
    const card = mount({ openDelay: 0 });
    enter(card, "touch");
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(false);
  });

  it("opens for a pen pointer", () => {
    const card = mount({ openDelay: 0 });
    enter(card, "pen");
    expect(card.isOpen()).toBe(true);
  });

  it("does not move focus when it opens or closes", () => {
    const card = mount({ openDelay: 0 });
    card.outside.focus();
    enter(card);
    expect(card.isOpen()).toBe(true);
    expect(document.activeElement).toBe(card.outside);
    leaveAway(card);
    vi.advanceTimersByTime(300);
    expect(card.isOpen()).toBe(false);
    expect(document.activeElement).toBe(card.outside);
  });
});

describe("trackHoverCard: closing", () => {
  it("closes on Escape and keeps focus on the trigger", () => {
    const card = mount({ openDelay: 0 });
    card.trigger.focus();
    expect(card.isOpen()).toBe(true);
    const event = key("Escape", card.trigger);
    expect(card.isOpen()).toBe(false);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(card.trigger);
  });

  it("closes on Escape while focus is inside the content", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    card.link().focus();
    key("Escape", card.link());
    expect(card.isOpen()).toBe(false);
  });

  it("ignores Escape when closeOnEscape is false", () => {
    const card = mount({ openDelay: 0, closeOnEscape: false });
    card.trigger.focus();
    key("Escape", card.trigger);
    expect(card.isOpen()).toBe(true);
  });

  it("drops an open that is still waiting for its delay on Escape", () => {
    const card = mount();
    enter(card);
    key("Escape", card.trigger);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(false);
  });

  it("stays open when the trigger is pressed", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    expect(card.isOpen()).toBe(true);
    pointer("pointerdown", card.trigger);
    pointer("pointerup", card.trigger);
    expect(card.isOpen()).toBe(true);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
  });

  it("drops a pending open when the trigger is pressed", () => {
    const card = mount();
    enter(card);
    pointer("pointerdown", card.trigger);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(false);
  });

  it("closes on a press outside the trigger and the content", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    pointer("pointerdown", document.body);
    expect(card.isOpen()).toBe(false);
  });

  it("does not close on a press inside the content", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    pointer("pointerdown", card.content() as HTMLElement);
    expect(card.isOpen()).toBe(true);
  });

  it("closes when an ancestor of the trigger scrolls it away", () => {
    const scroller = document.createElement("div");
    document.body.append(scroller);
    const card = mount({ openDelay: 0 }, { page: scroller });
    enter(card);
    scroll(scroller);
    // The trigger did not move (focus scrolled it into view before the card opened).
    expect(card.isOpen()).toBe(true);

    card.trigger.getBoundingClientRect = () => rect({ ...TRIGGER_BOX, y: TRIGGER_BOX.y - 40 });
    scroll(scroller);
    expect(card.isOpen()).toBe(false);
  });

  it("ignores the scroll of an element that does not contain the trigger", () => {
    const other = document.createElement("div");
    document.body.append(other);
    const card = mount({ openDelay: 0 });
    enter(card);
    card.trigger.getBoundingClientRect = () => rect({ ...TRIGGER_BOX, y: 0 });
    scroll(other);
    expect(card.isOpen()).toBe(true);
  });

  it("closes when the document scrolls the trigger", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    card.trigger.getBoundingClientRect = () => rect({ ...TRIGGER_BOX, y: 0 });
    scroll(document);
    expect(card.isOpen()).toBe(false);
  });

  it("stops listening once it is closed", () => {
    const card = mount({ openDelay: 0, closeDelay: 0 });
    enter(card);
    leaveAway(card);
    expect(card.isTracking()).toBe(false);
    const send = vi.spyOn(card.service, "send");
    key("Escape");
    scroll(document);
    expect(send).not.toHaveBeenCalled();
  });
});

describe("trackHoverCard: hoverable content", () => {
  it("stays open while the pointer crosses the gap onto the content", () => {
    const card = mount({ openDelay: 0, closeDelay: 0 });
    enter(card);
    // The content sits below the trigger (side bottom) with a gap of 10px.
    leave(card, 125, 120);
    pointer("pointermove", document, { x: 125, y: 124 });
    pointer("pointermove", document, { x: 125, y: 128 });
    expect(card.isOpen()).toBe(true);
    enterContent(card);
    expect(card.isOpen()).toBe(true);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
  });

  it("closes when the pointer leaves the safe area without reaching the content", () => {
    const card = mount({ openDelay: 0, closeDelay: 0 });
    enter(card);
    leave(card, 125, 120);
    pointer("pointermove", document, { x: 300, y: 60 });
    expect(card.isOpen()).toBe(false);
  });

  it("closes when the pointer leaves the window on its way to the content", () => {
    const card = mount({ openDelay: 0, closeDelay: 0 });
    enter(card);
    leave(card, 125, 120);
    document.documentElement.dispatchEvent(new Event("pointerleave"));
    expect(card.isOpen()).toBe(false);
  });

  it("closes after closeDelay once the pointer left the content for the page", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    leave(card, 125, 120);
    enterContent(card);
    leaveContentAway(card);
    vi.advanceTimersByTime(299);
    expect(card.isOpen()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.isOpen()).toBe(false);
  });

  it("stays open while the pointer returns from the content to the trigger", () => {
    const card = mount({ openDelay: 0, closeDelay: 0 });
    enter(card);
    leave(card, 125, 120);
    enterContent(card);
    pointer("pointerleave", card.content() as HTMLElement, { x: 125, y: 131 });
    pointer("pointermove", document, { x: 125, y: 125 });
    expect(card.isOpen()).toBe(true);
    pointer("pointermove", card.trigger, { x: 125, y: 115 });
    enter(card);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
  });

  it("keeps a pending close away when the pointer reaches the content within closeDelay", () => {
    const card = mount({ openDelay: 0, closeDelay: 300 });
    enter(card);
    leaveAway(card);
    vi.advanceTimersByTime(100);
    enterContent(card);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
  });

  it("keeps the card open while a press on the content is dragged out, and closes after the release", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    leave(card, 125, 120);
    enterContent(card);
    pointer("pointerdown", card.content() as HTMLElement, { x: 125, y: 145 });
    leaveContentAway(card);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);

    pointer("pointerup", document, { x: 125, y: 300 });
    vi.advanceTimersByTime(299);
    expect(card.isOpen()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.isOpen()).toBe(false);
  });

  it("stays open after a press on the content that ends on the content", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    leave(card, 125, 120);
    enterContent(card);
    pointer("pointerdown", card.content() as HTMLElement);
    pointer("pointerup", card.content() as HTMLElement);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
  });
});

describe("trackHoverCard: focus", () => {
  it("stays open while focus is on the trigger after the pointer left", () => {
    const card = mount({ openDelay: 0 });
    card.trigger.focus();
    enter(card);
    leaveAway(card);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
  });

  it("closes after closeDelay when focus leaves the trigger and the pointer is away", () => {
    const card = mount({ openDelay: 0, closeDelay: 200 });
    card.trigger.focus();
    expect(card.isOpen()).toBe(true);
    card.outside.focus();
    vi.advanceTimersByTime(199);
    expect(card.isOpen()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.isOpen()).toBe(false);
  });

  it("stays open when focus leaves the trigger while the pointer is on it", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    card.trigger.focus();
    card.outside.focus();
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
  });

  it("stays open while focus moves from the trigger into the content", () => {
    const card = mount({ openDelay: 0 });
    card.trigger.focus();
    expect(card.isOpen()).toBe(true);
    card.link().focus();
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
    expect(document.activeElement).toBe(card.link());
  });

  it("stays open while focus is inside the content and the pointer is away", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    card.link().focus();
    leaveAway(card);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
  });

  it("closes after closeDelay when focus leaves the content and the pointer is away", () => {
    const card = mount({ openDelay: 0 });
    card.trigger.focus();
    card.link().focus();
    card.outside.focus();
    vi.advanceTimersByTime(299);
    expect(card.isOpen()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.isOpen()).toBe(false);
  });

  it("stays open while focus moves back from the content to the trigger", () => {
    const card = mount({ openDelay: 0 });
    card.trigger.focus();
    card.link().focus();
    card.trigger.focus();
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(true);
  });

  it("does not stay open for focus that was in a content that has gone", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    card.link().focus();
    key("Escape", card.link());
    expect(card.isOpen()).toBe(false);
    // Opened again by the pointer, left again: nothing holds the card open any more.
    card.outside.focus();
    enter(card);
    expect(card.isOpen()).toBe(true);
    leaveAway(card);
    vi.advanceTimersByTime(300);
    expect(card.isOpen()).toBe(false);
  });
});

describe("trackHoverCard: disabled", () => {
  it("never opens by hover, focus, or setOpen while disabled", () => {
    const card = mount({ disabled: true, openDelay: 0 });
    enter(card);
    card.trigger.focus();
    card.api().setOpen(true);
    vi.advanceTimersByTime(2000);
    expect(card.isOpen()).toBe(false);
  });

  it("closes an open card when it becomes disabled, and does not return when enabled", () => {
    const onOpenChange = vi.fn();
    const card = mount({ openDelay: 0, onOpenChange });
    enter(card);
    expect(card.isOpen()).toBe(true);
    card.service.setProps({ ...card.service.getSnapshot().props, disabled: true });
    card.service.flush();
    expect(card.isOpen()).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    card.service.setProps({ ...card.service.getSnapshot().props, disabled: false });
    card.service.flush();
    expect(card.isOpen()).toBe(false);
  });

  it("requests a close from a controlled parent when it becomes disabled", () => {
    const onOpenChange = vi.fn();
    const card = mount({ open: true, onOpenChange });
    expect(card.isOpen()).toBe(true);
    card.service.setProps({ ...card.service.getSnapshot().props, disabled: true });
    card.service.flush();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("trackHoverCard: cleanup", () => {
  it("leaves no timers once the trigger unmounts", async () => {
    const card = mount({ openDelay: 500, closeDelay: 500 });
    enter(card);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    await card.unmountTrigger();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leaves no timers after a leave with a closeDelay and an unmount", async () => {
    const card = mount({ openDelay: 0, closeDelay: 500 });
    enter(card);
    leaveAway(card);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    await card.unmountTrigger();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leaves no timers after a focus opening and an unmount", async () => {
    const card = mount();
    card.trigger.focus();
    // jsdom schedules a zero-delay timer of its own when an element is focused.
    vi.advanceTimersByTime(0);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    await card.unmountTrigger();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops watching the pointer between the trigger and the content when it unmounts", async () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    leave(card, 125, 120);
    const remove = vi.spyOn(document, "removeEventListener");
    await card.unmountTrigger();
    expect(remove).toHaveBeenCalledWith("pointermove", expect.any(Function));
  });

  it("removes the document listeners when the card closes", () => {
    const card = mount({ openDelay: 0 });
    const addWindow = vi.spyOn(window, "addEventListener");
    const removeWindow = vi.spyOn(window, "removeEventListener");
    const addDocument = vi.spyOn(document, "addEventListener");
    const removeDocument = vi.spyOn(document, "removeEventListener");
    enter(card);
    expect(addWindow).toHaveBeenCalledWith("scroll", expect.any(Function), expect.anything());
    expect(addDocument).toHaveBeenCalledWith("focusin", expect.any(Function));
    expect(addDocument).toHaveBeenCalledWith("focusout", expect.any(Function));
    card.api().setOpen(false);
    expect(removeWindow).toHaveBeenCalledWith("scroll", expect.any(Function), expect.anything());
    expect(removeDocument).toHaveBeenCalledWith("focusin", expect.any(Function));
    expect(removeDocument).toHaveBeenCalledWith("focusout", expect.any(Function));
  });

  it("measures the placement and passes it on as the position", () => {
    const card = mount({ openDelay: 0 });
    enter(card);
    const { position } = card.service.getSnapshot().context;
    expect(position?.side).toBe("bottom");
    expect(card.api().getContentProps()["data-side"]).toBe("bottom");
  });
});
