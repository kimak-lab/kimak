// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  computePosition,
  getPositionerStyle,
  samePosition,
  trackPosition,
  type PlacementOptions,
  type Position,
  type VirtualElement,
} from "./position.js";

const viewport = { width: 1000, height: 800 };
const anchor = { x: 400, y: 100, width: 100, height: 40 };
const floating = { width: 200, height: 150 };
/** An anchor with room on every side. */
const middle = { x: 400, y: 400, width: 100, height: 40 };

describe("computePosition", () => {
  it("places below the anchor, centered, with the side offset", () => {
    const position = computePosition({ anchor, floating, viewport, sideOffset: 4 });
    expect(position).toMatchObject({ x: 350, y: 144, side: "bottom", align: "center" });
  });

  it("aligns start and end on the cross axis, mirrored in RTL", () => {
    expect(computePosition({ anchor, floating, viewport, align: "start" }).x).toBe(400);
    expect(computePosition({ anchor, floating, viewport, align: "end" }).x).toBe(300);
    expect(computePosition({ anchor, floating, viewport, align: "start", dir: "rtl" }).x).toBe(300);
    expect(computePosition({ anchor, floating, viewport, align: "end", dir: "rtl" }).x).toBe(400);
  });

  it("places on the left and right sides", () => {
    const right = computePosition({ anchor, floating, viewport, side: "right", sideOffset: 8 });
    expect(right).toMatchObject({ x: 508, side: "right" });
    const left = computePosition({ anchor, floating, viewport, side: "left", sideOffset: 8 });
    expect(left).toMatchObject({ x: 192, side: "left" });
  });

  it("flips to the opposite side when the preferred side overflows", () => {
    const low = { x: 400, y: 700, width: 100, height: 40 };
    const position = computePosition({ anchor: low, floating, viewport, sideOffset: 4 });
    expect(position.side).toBe("top");
    expect(position.y).toBe(700 - 150 - 4);
  });

  it("keeps the preferred side when neither side fits better", () => {
    const tall = { width: 200, height: 900 };
    expect(computePosition({ anchor, floating: tall, viewport }).side).toBe("bottom");
  });

  it("shifts on the cross axis to stay inside the collision padding", () => {
    const edge = { x: 0, y: 100, width: 40, height: 40 };
    expect(computePosition({ anchor: edge, floating, viewport, collisionPadding: 8 }).x).toBe(8);
    const right = { x: 980, y: 100, width: 20, height: 40 };
    expect(computePosition({ anchor: right, floating, viewport, collisionPadding: 8 }).x).toBe(792);
  });

  it("reports the available space on the main axis", () => {
    const position = computePosition({
      anchor,
      floating,
      viewport,
      sideOffset: 4,
      collisionPadding: 8,
    });
    expect(position.availableHeight).toBe(800 - 140 - 4 - 8);
    expect(position.availableWidth).toBe(1000 - 16);
    expect(position.anchorWidth).toBe(100);
  });
});

describe("computePosition: alignOffset", () => {
  it("moves start and center toward the end, and end toward the start", () => {
    const base = { anchor, floating, viewport, alignOffset: 10 };
    expect(computePosition({ ...base, align: "start" }).x).toBe(410);
    expect(computePosition({ ...base, align: "center" }).x).toBe(360);
    expect(computePosition({ ...base, align: "end" }).x).toBe(290);
  });

  it("mirrors in RTL", () => {
    const base = { anchor, floating, viewport, alignOffset: 10, dir: "rtl" as const };
    expect(computePosition({ ...base, align: "start" }).x).toBe(290);
    expect(computePosition({ ...base, align: "center" }).x).toBe(340);
    expect(computePosition({ ...base, align: "end" }).x).toBe(410);
  });

  it("moves along the vertical axis on the left and right sides", () => {
    const base = { anchor: middle, floating, viewport, side: "right" as const, alignOffset: 6 };
    expect(computePosition({ ...base, align: "start" }).y).toBe(406);
    expect(computePosition({ ...base, align: "end" }).y).toBe(400 + 40 - 150 - 6);
  });

  it("is still clamped by the collision padding", () => {
    const edge = { x: 0, y: 100, width: 40, height: 40 };
    const position = computePosition({
      anchor: edge,
      floating,
      viewport,
      align: "start",
      alignOffset: -50,
      collisionPadding: 8,
    });
    expect(position.x).toBe(8);
  });
});

describe("computePosition: arrow", () => {
  it("points at the anchor center on the top and bottom sides", () => {
    const bottom = computePosition({ anchor, floating, viewport, align: "start" });
    expect(bottom).toMatchObject({ side: "bottom", arrowX: 50, arrowY: null });
    const top = computePosition({ anchor: middle, floating, viewport, side: "top", align: "end" });
    expect(top).toMatchObject({ side: "top", x: 300, arrowX: 150, arrowY: null });
  });

  it("points at the anchor center on the left and right sides", () => {
    const right = computePosition({ anchor, floating, viewport, side: "right", align: "start" });
    expect(right).toMatchObject({ side: "right", y: 100, arrowX: null, arrowY: 20 });
    const left = computePosition({ anchor, floating, viewport, side: "left", align: "center" });
    expect(left).toMatchObject({ side: "left", y: 45, arrowX: null, arrowY: 75 });
  });

  it("clamps to the arrow padding when the anchor center is past the edge", () => {
    // The floating element is shifted right by the collision padding, so the
    // small anchor's center (x = 4) lies left of the floating element.
    const edge = { x: 0, y: 100, width: 8, height: 40 };
    const position = computePosition({
      anchor: edge,
      floating,
      viewport,
      collisionPadding: 8,
      arrowPadding: 12,
    });
    expect(position.x).toBe(8);
    expect(position.arrowX).toBe(12);

    const right = { x: 992, y: 100, width: 8, height: 40 };
    const end = computePosition({
      anchor: right,
      floating,
      viewport,
      collisionPadding: 8,
      arrowPadding: 12,
    });
    expect(end.x).toBe(792);
    expect(end.arrowX).toBe(200 - 12);
  });

  it("clamps on the vertical axis too", () => {
    const high = { x: 400, y: 0, width: 100, height: 4 };
    const position = computePosition({
      anchor: high,
      floating,
      viewport,
      side: "right",
      arrowPadding: 10,
    });
    expect(position.y).toBe(0);
    expect(position.arrowY).toBe(10);
  });

  it("stays centered when the floating element is smaller than the padding", () => {
    const tiny = { width: 10, height: 10 };
    expect(computePosition({ anchor, floating: tiny, viewport, arrowPadding: 8 }).arrowX).toBe(5);
  });

  it("follows the mirrored alignment in RTL", () => {
    const position = computePosition({ anchor, floating, viewport, align: "start", dir: "rtl" });
    expect(position.x).toBe(300);
    expect(position.arrowX).toBe(150);
  });
});

describe("samePosition", () => {
  it("compares by value", () => {
    const a = computePosition({ anchor, floating, viewport });
    const b = computePosition({ anchor, floating, viewport });
    expect(samePosition(a, b)).toBe(true);
    expect(samePosition(a, { ...b, x: b.x + 1 })).toBe(false);
    expect(samePosition(a, { ...b, arrowX: 1 })).toBe(false);
    expect(samePosition(a, { ...b, arrowY: 1 })).toBe(false);
    expect(samePosition(null, b)).toBe(false);
  });
});

function rect(x: number, y: number, width: number, height: number): DOMRect {
  return {
    x,
    y,
    left: x,
    top: y,
    width,
    height,
    right: x + width,
    bottom: y + height,
    toJSON: () => ({}),
  };
}

function floatingElement(width: number, height: number): HTMLElement {
  const node = document.createElement("div");
  document.body.append(node);
  node.getBoundingClientRect = () => rect(0, 0, width, height);
  return node;
}

describe("trackPosition", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("positions once synchronously against an element anchor", () => {
    const trigger = document.createElement("button");
    document.body.append(trigger);
    trigger.getBoundingClientRect = () => rect(100, 50, 80, 30);
    const onPosition = vi.fn<(position: Position) => void>();

    const stop = trackPosition({
      anchor: trigger,
      floating: floatingElement(120, 60),
      getOptions: () => ({ sideOffset: 4 }),
      onPosition,
    });

    expect(onPosition).toHaveBeenCalledTimes(1);
    expect(onPosition.mock.calls[0]?.[0]).toMatchObject({
      side: "bottom",
      x: 80,
      y: 84,
      arrowX: 60,
      anchorWidth: 80,
    });
    stop();
  });

  it("anchors to a virtual element", () => {
    const pointer: VirtualElement = {
      getBoundingClientRect: () => ({ left: 300, top: 200, width: 0, height: 0 }),
    };
    const onPosition = vi.fn<(position: Position) => void>();

    const stop = trackPosition({
      anchor: pointer,
      floating: floatingElement(100, 50),
      getOptions: () => ({ align: "start" }),
      onPosition,
    });

    expect(onPosition.mock.calls[0]?.[0]).toMatchObject({ x: 300, y: 200, arrowX: 0 });
    stop();
  });

  it("re-reads the options on every update and skips unchanged positions", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const trigger = document.createElement("button");
    document.body.append(trigger);
    trigger.getBoundingClientRect = () => rect(400, 400, 100, 40);
    let options: PlacementOptions = { side: "bottom" };
    const onPosition = vi.fn<(position: Position) => void>();

    const stop = trackPosition({
      anchor: trigger,
      floating: floatingElement(200, 150),
      getOptions: () => options,
      onPosition,
    });
    expect(onPosition).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new Event("resize"));
    frames.shift()?.(0);
    expect(onPosition).toHaveBeenCalledTimes(1);

    options = { side: "top", sideOffset: 8 };
    window.dispatchEvent(new Event("resize"));
    frames.shift()?.(0);
    expect(onPosition).toHaveBeenCalledTimes(2);
    expect(onPosition.mock.calls[1]?.[0]).toMatchObject({ side: "top", y: 400 - 150 - 8 });

    stop();
    window.dispatchEvent(new Event("resize"));
    expect(frames).toHaveLength(0);
  });
});

describe("getPositionerStyle", () => {
  it("leaves the transform and variables unset before the first measurement", () => {
    expect(getPositionerStyle(null)).toEqual({
      position: "fixed",
      top: 0,
      left: 0,
      minWidth: "max-content",
      transform: undefined,
      "--kimak-available-width": undefined,
      "--kimak-available-height": undefined,
      "--kimak-anchor-width": undefined,
      "--kimak-anchor-height": undefined,
      "--kimak-arrow-x": undefined,
      "--kimak-arrow-y": undefined,
    });
  });

  it("translates to the position and exposes the measurements", () => {
    const position = computePosition({ anchor, floating, viewport, sideOffset: 4 });
    expect(getPositionerStyle(position)).toEqual({
      position: "fixed",
      top: 0,
      left: 0,
      minWidth: "max-content",
      transform: "translate3d(350px, 144px, 0)",
      "--kimak-available-width": "1000px",
      "--kimak-available-height": "656px",
      "--kimak-anchor-width": "100px",
      "--kimak-anchor-height": "40px",
      "--kimak-arrow-x": "100px",
      "--kimak-arrow-y": undefined,
    });
  });
});
