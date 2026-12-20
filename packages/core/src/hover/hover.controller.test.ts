// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHoverController, type HoverControllerOptions } from "./hover.controller.js";
import { createServiceLookup } from "./hover.registry.js";

const mouse = { pointerType: "mouse", clientX: 0, clientY: 0 };

function setup(overrides: Partial<HoverControllerOptions> = {}) {
  const state = { open: false, disabled: false };
  const open = vi.fn((_instant: boolean) => {
    state.open = true;
  });
  const close = vi.fn(() => {
    state.open = false;
  });
  const controller = createHoverController({
    isOpen: () => state.open,
    isRequested: () => state.open,
    isDisabled: () => state.disabled,
    getSide: () => "bottom",
    getOpenDelay: () => 100,
    getCloseDelay: () => 50,
    closesOnPress: () => false,
    getDocument: () => document,
    getTrigger: () => null,
    getContent: () => null,
    subscribe: () => () => {},
    open,
    close,
    ...overrides,
  });
  return { controller, state, open, close };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
});

describe("createServiceLookup", () => {
  it("creates one value per service, on first use", () => {
    const create = vi.fn((service: { name: string }) => ({ owner: service.name }));
    const lookup = createServiceLookup(create);
    const first = { name: "first" };
    const second = { name: "second" };
    expect(lookup(first)).toBe(lookup(first));
    expect(lookup(second)).not.toBe(lookup(first));
    expect(create).toHaveBeenCalledTimes(2);
  });
});

describe("createHoverController", () => {
  it("reports an opening that waited for the delay as not instant, and openNow as instant", () => {
    const { controller, open, state } = setup();
    controller.pointerEnter(mouse);
    vi.advanceTimersByTime(100);
    expect(open).toHaveBeenLastCalledWith(false);

    state.open = false;
    controller.openNow();
    expect(open).toHaveBeenLastCalledWith(true);
  });

  it("opens at once without a delay and treats that as instant", () => {
    const { controller, open } = setup({ getOpenDelay: () => 0 });
    controller.pointerEnter(mouse);
    expect(open).toHaveBeenCalledWith(true);
  });

  it("schedules the close after the pointer left, unless something else holds the overlay open", () => {
    let held = false;
    const { controller, close } = setup({ getOpenDelay: () => 0, isHeld: () => held });
    controller.pointerEnter(mouse);
    held = true;
    controller.pointerLeave(mouse);
    vi.advanceTimersByTime(1000);
    expect(close).not.toHaveBeenCalled();
    expect(controller.isPointerInside()).toBe(false);

    held = false;
    controller.scheduleClose();
    vi.advanceTimersByTime(50);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("closes on a press only when closesOnPress says so, and always remembers the press", () => {
    const keep = setup({ getOpenDelay: () => 0 });
    keep.controller.pointerEnter(mouse);
    keep.controller.pointerDown(mouse);
    expect(keep.close).not.toHaveBeenCalled();
    expect(keep.controller.isPressing()).toBe(true);
    document.dispatchEvent(new Event("pointerup"));
    expect(keep.controller.isPressing()).toBe(false);

    const closing = setup({ getOpenDelay: () => 0, closesOnPress: () => true });
    closing.controller.pointerEnter(mouse);
    closing.controller.pointerDown(mouse);
    expect(closing.close).toHaveBeenCalledTimes(1);
    closing.controller.setTriggerMounted(false);
  });

  it("does not open while disabled, and ignores touch", () => {
    const { controller, state, open } = setup({ getOpenDelay: () => 0 });
    state.disabled = true;
    controller.pointerEnter(mouse);
    controller.scheduleOpen();
    state.disabled = false;
    controller.pointerEnter({ ...mouse, pointerType: "touch" });
    expect(open).not.toHaveBeenCalled();
  });

  it("drops every timer when the trigger unmounts", () => {
    const { controller } = setup();
    controller.pointerEnter(mouse);
    expect(vi.getTimerCount()).toBe(1);
    controller.setTriggerMounted(false);
    expect(vi.getTimerCount()).toBe(0);
  });
});
