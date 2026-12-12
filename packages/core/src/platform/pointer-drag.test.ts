// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { getPointRatio, trackPointerDrag, type PointRatioOptions } from "./pointer-drag.js";

function pointer(type: string, pointerId: number, clientX = 0, clientY = 0): PointerEvent {
  return new PointerEvent(type, { pointerId, clientX, clientY, bubbles: true });
}

function setup() {
  const target = document.createElement("div");
  document.body.append(target);
  return target;
}

describe("trackPointerDrag", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("reports moves of the tracked pointer and ends on pointerup", () => {
    const target = setup();
    const onMove = vi.fn();
    const onEnd = vi.fn();
    trackPointerDrag(target, pointer("pointerdown", 1, 5, 5), { onMove, onEnd });

    target.dispatchEvent(pointer("pointermove", 1, 10, 20));
    document.body.dispatchEvent(pointer("pointermove", 1, 30, 40));
    expect(onMove).toHaveBeenCalledTimes(2);
    expect(onMove.mock.calls[0]?.[0]).toEqual({ x: 10, y: 20 });
    expect(onMove.mock.calls[1]?.[0]).toEqual({ x: 30, y: 40 });
    expect(onMove.mock.calls[1]?.[1]).toBeInstanceOf(PointerEvent);

    const up = pointer("pointerup", 1, 50, 60);
    document.dispatchEvent(up);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd).toHaveBeenCalledWith({ x: 50, y: 60 }, up);

    document.dispatchEvent(pointer("pointermove", 1, 70, 80));
    document.dispatchEvent(pointer("pointerup", 1));
    expect(onMove).toHaveBeenCalledTimes(2);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("ignores a second pointer during the drag", () => {
    const target = setup();
    const onMove = vi.fn();
    const onEnd = vi.fn();
    trackPointerDrag(target, pointer("pointerdown", 1), { onMove, onEnd });

    document.dispatchEvent(pointer("pointermove", 2, 10, 10));
    document.dispatchEvent(pointer("pointerup", 2));
    document.dispatchEvent(pointer("pointercancel", 2));
    expect(onMove).not.toHaveBeenCalled();
    expect(onEnd).not.toHaveBeenCalled();

    document.dispatchEvent(pointer("pointermove", 1, 3, 4));
    expect(onMove).toHaveBeenCalledWith({ x: 3, y: 4 }, expect.any(PointerEvent));
  });

  it("ends on pointercancel and passes the cancel event", () => {
    const target = setup();
    const onMove = vi.fn();
    const onEnd = vi.fn();
    trackPointerDrag(target, pointer("pointerdown", 1), { onMove, onEnd });

    document.dispatchEvent(pointer("pointercancel", 1, 7, 8));
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0]?.[1].type).toBe("pointercancel");

    document.dispatchEvent(pointer("pointermove", 1));
    expect(onMove).not.toHaveBeenCalled();
  });

  it("cleanup stops tracking without calling onEnd and is safe to call twice", () => {
    const target = setup();
    const onMove = vi.fn();
    const onEnd = vi.fn();
    const cleanup = trackPointerDrag(target, pointer("pointerdown", 1), { onMove, onEnd });

    cleanup();
    cleanup();
    document.dispatchEvent(pointer("pointermove", 1));
    document.dispatchEvent(pointer("pointerup", 1));
    expect(onMove).not.toHaveBeenCalled();
    expect(onEnd).not.toHaveBeenCalled();
  });

  it("works without onEnd", () => {
    const target = setup();
    const onMove = vi.fn();
    trackPointerDrag(target, pointer("pointerdown", 1), { onMove });
    expect(() => document.dispatchEvent(pointer("pointerup", 1))).not.toThrow();
  });

  it("works where pointer capture is missing (jsdom)", () => {
    const target = setup();
    expect(target.setPointerCapture).toBeUndefined();
    const onMove = vi.fn();
    const cleanup = trackPointerDrag(target, pointer("pointerdown", 1), { onMove });
    document.dispatchEvent(pointer("pointermove", 1, 1, 1));
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(cleanup).not.toThrow();
  });

  it("captures the pointer on the target and releases it at the end", () => {
    const target = setup();
    const captured = new Set<number>();
    const setPointerCapture = vi.fn((id: number) => captured.add(id));
    const releasePointerCapture = vi.fn((id: number) => captured.delete(id));
    Object.assign(target, {
      setPointerCapture,
      releasePointerCapture,
      hasPointerCapture: (id: number) => captured.has(id),
    });

    trackPointerDrag(target, pointer("pointerdown", 7), { onMove: vi.fn() });
    expect(setPointerCapture).toHaveBeenCalledWith(7);

    document.dispatchEvent(pointer("pointerup", 7));
    expect(releasePointerCapture).toHaveBeenCalledWith(7);
    expect(captured.size).toBe(0);
  });

  it("keeps tracking when setPointerCapture throws", () => {
    const target = setup();
    Object.assign(target, {
      setPointerCapture: () => {
        throw new DOMException("No active pointer", "NotFoundError");
      },
      hasPointerCapture: () => false,
      releasePointerCapture: vi.fn(),
    });
    const onMove = vi.fn();
    const onEnd = vi.fn();
    trackPointerDrag(target, pointer("pointerdown", 1), { onMove, onEnd });
    document.dispatchEvent(pointer("pointermove", 1));
    document.dispatchEvent(pointer("pointerup", 1));
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});

describe("getPointRatio", () => {
  const rect = { x: 100, y: 50, width: 200, height: 100 };

  it.each<[string, { x: number; y: number }, PointRatioOptions, number]>([
    ["horizontal left edge", { x: 100, y: 0 }, {}, 0],
    ["horizontal quarter", { x: 150, y: 0 }, {}, 0.25],
    ["horizontal right edge", { x: 300, y: 0 }, {}, 1],
    ["rtl right edge", { x: 300, y: 0 }, { dir: "rtl" }, 0],
    ["rtl quarter from the right", { x: 250, y: 0 }, { dir: "rtl" }, 0.25],
    ["inverted ltr", { x: 150, y: 0 }, { inverted: true }, 0.75],
    ["inverted rtl", { x: 150, y: 0 }, { dir: "rtl", inverted: true }, 0.25],
    ["vertical bottom edge", { x: 0, y: 150 }, { orientation: "vertical" }, 0],
    ["vertical top edge", { x: 0, y: 50 }, { orientation: "vertical" }, 1],
    ["vertical quarter from the bottom", { x: 0, y: 125 }, { orientation: "vertical" }, 0.25],
    ["vertical ignores rtl", { x: 0, y: 125 }, { orientation: "vertical", dir: "rtl" }, 0.25],
    [
      "vertical inverted counts from the top",
      { x: 0, y: 75 },
      { orientation: "vertical", inverted: true },
      0.25,
    ],
  ])("%s", (_name, point, options, expected) => {
    expect(getPointRatio(point, rect, options)).toBeCloseTo(expected, 10);
  });

  it("clamps points outside the rect", () => {
    expect(getPointRatio({ x: 0, y: 0 }, rect)).toBe(0);
    expect(getPointRatio({ x: 999, y: 0 }, rect)).toBe(1);
    expect(getPointRatio({ x: 999, y: 0 }, rect, { dir: "rtl" })).toBe(0);
    expect(getPointRatio({ x: 0, y: -999 }, rect, { orientation: "vertical" })).toBe(1);
    expect(getPointRatio({ x: 0, y: 999 }, rect, { orientation: "vertical" })).toBe(0);
  });

  it("returns 0 for a rect with no length on the axis", () => {
    expect(getPointRatio({ x: 5, y: 5 }, { x: 0, y: 0, width: 0, height: 10 })).toBe(0);
    expect(
      getPointRatio(
        { x: 5, y: 5 },
        { x: 0, y: 0, width: 10, height: 0 },
        { orientation: "vertical" },
      ),
    ).toBe(0);
  });

  it("accepts a DOMRect", () => {
    expect(getPointRatio({ x: 15, y: 0 }, new DOMRect(10, 0, 20, 20))).toBe(0.25);
  });
});
