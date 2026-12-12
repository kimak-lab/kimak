// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createDelayGroup,
  createHoverIntent,
  getSafePolygon,
  isPointInPolygon,
  trackSafePolygon,
  type HoverIntentOptions,
} from "./hover-intent.js";
import type { Point } from "./pointer-drag.js";
import type { Side } from "./position.js";

function setupIntent(options: Partial<HoverIntentOptions> = {}) {
  const onOpen = vi.fn();
  const onClose = vi.fn();
  const current: HoverIntentOptions = { onOpen, onClose, ...options };
  const intent = createHoverIntent(() => current);
  return { intent, onOpen, onClose, current };
}

describe("createHoverIntent", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs synchronously with the default zero delays", () => {
    const { intent, onOpen, onClose } = setupIntent();
    intent.enter();
    expect(onOpen).toHaveBeenCalledTimes(1);
    intent.leave();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("opens after openDelay and closes after closeDelay", () => {
    const { intent, onOpen, onClose } = setupIntent({ openDelay: 500, closeDelay: 200 });
    intent.enter();
    vi.advanceTimersByTime(499);
    expect(onOpen).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onOpen).toHaveBeenCalledTimes(1);

    intent.leave();
    vi.advanceTimersByTime(199);
    expect(onClose).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("enter during a pending close cancels the close", () => {
    const { intent, onOpen, onClose } = setupIntent({ openDelay: 0, closeDelay: 300 });
    intent.enter();
    intent.leave();
    vi.advanceTimersByTime(100);
    intent.enter();
    vi.advanceTimersByTime(1000);
    expect(onClose).not.toHaveBeenCalled();
    expect(onOpen).toHaveBeenCalledTimes(2);
  });

  it("leave during a pending open cancels the open", () => {
    const { intent, onOpen, onClose } = setupIntent({ openDelay: 500, closeDelay: 0 });
    intent.enter();
    vi.advanceTimersByTime(300);
    intent.leave();
    vi.advanceTimersByTime(1000);
    expect(onOpen).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("a repeated enter keeps the original open schedule", () => {
    const { intent, onOpen } = setupIntent({ openDelay: 500 });
    intent.enter();
    vi.advanceTimersByTime(300);
    intent.enter();
    vi.advanceTimersByTime(200);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("a repeated leave keeps the original close schedule", () => {
    const { intent, onClose } = setupIntent({ closeDelay: 500 });
    intent.leave();
    vi.advanceTimersByTime(300);
    intent.leave();
    vi.advanceTimersByTime(200);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("cancel drops pending timers", () => {
    const { intent, onOpen, onClose } = setupIntent({ openDelay: 100, closeDelay: 100 });
    intent.enter();
    intent.cancel();
    vi.advanceTimersByTime(1000);
    expect(onOpen).not.toHaveBeenCalled();

    intent.leave();
    intent.cancel();
    vi.advanceTimersByTime(1000);
    expect(onClose).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("reads the options on every call", () => {
    const { intent, onOpen, current } = setupIntent({ openDelay: 500 });
    current.openDelay = 0;
    intent.enter();
    expect(onOpen).toHaveBeenCalledTimes(1);

    const replaced = vi.fn();
    current.openDelay = 100;
    intent.leave();
    intent.enter();
    current.onOpen = replaced;
    vi.advanceTimersByTime(100);
    expect(replaced).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("createDelayGroup", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not skip before any member opened", () => {
    expect(createDelayGroup().shouldSkipDelay()).toBe(false);
  });

  it("skips while a member is open", () => {
    const group = createDelayGroup();
    group.notifyOpen();
    vi.advanceTimersByTime(10_000);
    expect(group.shouldSkipDelay()).toBe(true);
  });

  it("skips within skipDelay after the last close, then stops", () => {
    const group = createDelayGroup();
    group.notifyOpen();
    group.notifyClose();
    vi.advanceTimersByTime(299);
    expect(group.shouldSkipDelay()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(group.shouldSkipDelay()).toBe(false);
  });

  it("honors a custom skipDelay", () => {
    const group = createDelayGroup({ skipDelay: 1000 });
    group.notifyOpen();
    group.notifyClose();
    vi.advanceTimersByTime(999);
    expect(group.shouldSkipDelay()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(group.shouldSkipDelay()).toBe(false);
  });

  it("keeps skipping while another member stays open across a hand-off", () => {
    const group = createDelayGroup();
    group.notifyOpen();
    group.notifyOpen();
    group.notifyClose();
    vi.advanceTimersByTime(5000);
    expect(group.shouldSkipDelay()).toBe(true);
    group.notifyClose();
    vi.advanceTimersByTime(300);
    expect(group.shouldSkipDelay()).toBe(false);
  });

  it("an unbalanced close does not block later skipping", () => {
    const group = createDelayGroup({ skipDelay: 0 });
    group.notifyClose();
    group.notifyClose();
    expect(group.shouldSkipDelay()).toBe(false);
    group.notifyOpen();
    expect(group.shouldSkipDelay()).toBe(true);
  });
});

describe("isPointInPolygon", () => {
  const square: Point[] = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ];

  it("detects points inside and outside a square in either winding", () => {
    expect(isPointInPolygon({ x: 5, y: 5 }, square)).toBe(true);
    expect(isPointInPolygon({ x: 5, y: 5 }, [...square].reverse())).toBe(true);
    expect(isPointInPolygon({ x: 15, y: 5 }, square)).toBe(false);
    expect(isPointInPolygon({ x: -1, y: 5 }, square)).toBe(false);
    expect(isPointInPolygon({ x: 5, y: 11 }, square)).toBe(false);
  });

  it("handles a concave polygon", () => {
    const chevron: Point[] = [
      { x: 0, y: 0 },
      { x: 10, y: 5 },
      { x: 0, y: 10 },
      { x: 4, y: 5 },
    ];
    expect(isPointInPolygon({ x: 6, y: 5 }, chevron)).toBe(true);
    expect(isPointInPolygon({ x: 2, y: 5 }, chevron)).toBe(false);
  });

  it("returns false for an empty polygon", () => {
    expect(isPointInPolygon({ x: 0, y: 0 }, [])).toBe(false);
  });
});

describe("getSafePolygon", () => {
  // A 100 x 50 floating rect, 40 px away from an exit point, on each side.
  const cases: Array<{
    side: Side;
    exit: Point;
    floating: { x: number; y: number; width: number; height: number };
    inside: Point[];
    outside: Point[];
  }> = [
    {
      side: "right",
      exit: { x: 100, y: 100 },
      floating: { x: 140, y: 60, width: 100, height: 80 },
      inside: [
        { x: 101, y: 100 },
        { x: 120, y: 85 },
        { x: 139, y: 61 },
        { x: 139, y: 139 },
        { x: 141, y: 100 },
      ],
      outside: [
        { x: 120, y: 60 },
        { x: 120, y: 140 },
        { x: 90, y: 100 },
      ],
    },
    {
      side: "left",
      exit: { x: 300, y: 100 },
      floating: { x: 160, y: 60, width: 100, height: 80 },
      inside: [
        { x: 299, y: 100 },
        { x: 280, y: 85 },
        { x: 261, y: 61 },
        { x: 261, y: 139 },
        { x: 259, y: 100 },
      ],
      outside: [
        { x: 280, y: 60 },
        { x: 280, y: 140 },
        { x: 310, y: 100 },
      ],
    },
    {
      side: "bottom",
      exit: { x: 100, y: 100 },
      floating: { x: 60, y: 140, width: 80, height: 50 },
      inside: [
        { x: 100, y: 101 },
        { x: 85, y: 120 },
        { x: 61, y: 139 },
        { x: 139, y: 139 },
        { x: 100, y: 141 },
      ],
      outside: [
        { x: 60, y: 120 },
        { x: 140, y: 120 },
        { x: 100, y: 90 },
      ],
    },
    {
      side: "top",
      exit: { x: 100, y: 200 },
      floating: { x: 60, y: 110, width: 80, height: 50 },
      inside: [
        { x: 100, y: 199 },
        { x: 85, y: 180 },
        { x: 61, y: 161 },
        { x: 139, y: 161 },
        { x: 100, y: 159 },
      ],
      outside: [
        { x: 60, y: 180 },
        { x: 140, y: 180 },
        { x: 100, y: 210 },
      ],
    },
  ];

  it.each(cases)(
    "covers the way to content on the $side",
    ({ side, exit, floating, inside, outside }) => {
      const polygon = getSafePolygon(exit, floating, side);
      expect(polygon).toHaveLength(4);
      for (const point of inside)
        expect(isPointInPolygon(point, polygon), JSON.stringify(point)).toBe(true);
      for (const point of outside)
        expect(isPointInPolygon(point, polygon), JSON.stringify(point)).toBe(false);
    },
  );

  it("widens the area by buffer", () => {
    const exit = { x: 100, y: 100 };
    const floating = { x: 140, y: 60, width: 100, height: 80 };
    const justAbove = { x: 144, y: 56 };
    expect(isPointInPolygon(justAbove, getSafePolygon(exit, floating, "right"))).toBe(false);
    expect(isPointInPolygon(justAbove, getSafePolygon(exit, floating, "right", 5))).toBe(true);
    expect(isPointInPolygon({ x: 99, y: 100 }, getSafePolygon(exit, floating, "right", 0))).toBe(
      false,
    );
    expect(isPointInPolygon({ x: 99, y: 100 }, getSafePolygon(exit, floating, "right"))).toBe(true);
  });
});

describe("trackSafePolygon", () => {
  const polygon = getSafePolygon(
    { x: 100, y: 100 },
    { x: 140, y: 60, width: 100, height: 80 },
    "right",
  );
  const isInsideRect = (point: Point) =>
    point.x >= 140 && point.x <= 240 && point.y >= 60 && point.y <= 140;

  function move(x: number, y: number) {
    document.dispatchEvent(
      new PointerEvent("pointermove", { clientX: x, clientY: y, bubbles: true }),
    );
  }

  it("does nothing while the pointer stays inside the polygon", () => {
    const onLeave = vi.fn();
    const cleanup = trackSafePolygon(document, {
      getPolygon: () => polygon,
      isInsideFloating: isInsideRect,
      onLeave,
    });
    move(110, 100);
    move(130, 90);
    expect(onLeave).not.toHaveBeenCalled();
    cleanup();
  });

  it("calls onLeave once when the pointer leaves the polygon", () => {
    const onLeave = vi.fn();
    trackSafePolygon(document, {
      getPolygon: () => polygon,
      isInsideFloating: isInsideRect,
      onLeave,
    });
    move(110, 100);
    move(110, 20);
    move(110, 10);
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it("stops when the pointer reaches the floating content", () => {
    const onLeave = vi.fn();
    const getPolygon = vi.fn(() => polygon);
    trackSafePolygon(document, { getPolygon, isInsideFloating: isInsideRect, onLeave });
    move(120, 100);
    move(200, 100);
    move(500, 500);
    expect(onLeave).not.toHaveBeenCalled();
    expect(getPolygon).toHaveBeenCalledTimes(1);
  });

  it("passes the move event to isInsideFloating", () => {
    const content = document.createElement("div");
    document.body.append(content);
    const onLeave = vi.fn();
    trackSafePolygon(document, {
      getPolygon: () => [],
      isInsideFloating: (_point, event) => content.contains(event.target as Node),
      onLeave,
    });
    content.dispatchEvent(
      new PointerEvent("pointermove", { clientX: 0, clientY: 0, bubbles: true }),
    );
    move(0, 0);
    expect(onLeave).not.toHaveBeenCalled();
    content.remove();
  });

  it("cleanup stops tracking", () => {
    const onLeave = vi.fn();
    const cleanup = trackSafePolygon(document, {
      getPolygon: () => polygon,
      isInsideFloating: isInsideRect,
      onLeave,
    });
    cleanup();
    cleanup();
    move(0, 0);
    expect(onLeave).not.toHaveBeenCalled();
  });
});
