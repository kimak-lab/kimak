import { describe, expect, it } from "vitest";
import { clamp, getDecimalCount, getPercent, getValueFromPercent, snapToStep } from "./numeric.js";

describe("clamp", () => {
  it("keeps values inside the range and pulls others to the nearest bound", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
    expect(clamp(-15, -10, -2)).toBe(-10);
  });

  it("returns min for an inverted range", () => {
    expect(clamp(5, 10, 0)).toBe(10);
    expect(clamp(50, 10, 0)).toBe(10);
  });

  it("allows a zero-width range", () => {
    expect(clamp(3, 4, 4)).toBe(4);
  });
});

describe("getPercent", () => {
  it("maps the range to 0..100", () => {
    expect(getPercent(0, 0, 200)).toBe(0);
    expect(getPercent(50, 0, 200)).toBe(25);
    expect(getPercent(200, 0, 200)).toBe(100);
  });

  it("works with negative ranges", () => {
    expect(getPercent(-6, -10, -2)).toBe(50);
    expect(getPercent(0, -50, 50)).toBe(50);
  });

  it("clamps values outside the range", () => {
    expect(getPercent(-5, 0, 10)).toBe(0);
    expect(getPercent(15, 0, 10)).toBe(100);
  });

  it("returns 0 for a zero-width or inverted range", () => {
    expect(getPercent(5, 5, 5)).toBe(0);
    expect(getPercent(5, 10, 0)).toBe(0);
  });
});

describe("getValueFromPercent", () => {
  it("is the inverse of getPercent", () => {
    expect(getValueFromPercent(0, 10, 20)).toBe(10);
    expect(getValueFromPercent(50, 10, 20)).toBe(15);
    expect(getValueFromPercent(100, 10, 20)).toBe(20);
    expect(getValueFromPercent(getPercent(-4, -10, -2), -10, -2)).toBe(-4);
  });

  it("clamps the percentage", () => {
    expect(getValueFromPercent(-20, 0, 10)).toBe(0);
    expect(getValueFromPercent(120, 0, 10)).toBe(10);
  });

  it("returns min for a zero-width range", () => {
    expect(getValueFromPercent(70, 3, 3)).toBe(3);
  });
});

describe("getDecimalCount", () => {
  it.each([
    [0, 0],
    [5, 0],
    [-5, 0],
    [0.1, 1],
    [0.25, 2],
    [-1.125, 3],
    [1e-7, 7],
    [1.5e-7, 8],
    [2.25e-10, 12],
    [1e21, 0],
    [1.5e21, 0],
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
  ])("getDecimalCount(%s) is %s", (value, expected) => {
    expect(getDecimalCount(value)).toBe(expected);
  });
});

describe("snapToStep", () => {
  it("snaps to the nearest step counted from min", () => {
    expect(snapToStep(7, 0, 10, 5)).toBe(5);
    expect(snapToStep(8, 0, 10, 5)).toBe(10);
    expect(snapToStep(4, 1, 10, 3)).toBe(4);
    expect(snapToStep(5, 1, 10, 3)).toBe(4);
    expect(snapToStep(6, 1, 10, 3)).toBe(7);
  });

  it("rounds away floating-point error", () => {
    expect(snapToStep(0.30000000000000004, 0, 1, 0.1)).toBe(0.3);
    expect(snapToStep(0.1 + 0.2, 0, 1, 0.1)).toBe(0.3);
    expect(snapToStep(0.7, 0, 1, 0.1)).toBe(0.7);
    expect(snapToStep(0.58, 0, 1, 0.01)).toBe(0.58);
    expect(snapToStep(0.3, 0.1, 1, 0.2)).toBe(0.3);
    expect(snapToStep(0.000_000_35, 0, 1, 1e-7)).toBe(0.000_000_4);
  });

  it("keeps the precision of min when it is finer than the step", () => {
    expect(snapToStep(2, 0.25, 10, 1)).toBe(2.25);
  });

  it("works with negative ranges", () => {
    expect(snapToStep(-4.4, -10, -2, 1)).toBe(-4);
    expect(snapToStep(-6.2, -10, -2, 0.5)).toBe(-6);
    expect(snapToStep(-0.25, -1, 1, 0.1)).toBe(-0.2);
  });

  it("never returns -0", () => {
    // Without normalization this lands on -2.2e-16, which `toFixed(1)` turns into -0.
    expect(Object.is(snapToStep(0, -1.8, 1, 0.3), 0)).toBe(true);
  });

  it("clamps to the range, keeping max reachable when it is not on a step", () => {
    expect(snapToStep(-3, 0, 10, 1)).toBe(0);
    expect(snapToStep(13, 0, 10, 1)).toBe(10);
    expect(snapToStep(9.5, 0, 10, 4)).toBe(8);
    expect(snapToStep(10, 0, 10, 4)).toBe(10);
  });

  it("handles a zero-width range", () => {
    expect(snapToStep(7, 5, 5, 1)).toBe(5);
  });

  it("only clamps when the step is not positive and finite", () => {
    expect(snapToStep(3.3, 0, 10, 0)).toBe(3.3);
    expect(snapToStep(3.3, 0, 10, -1)).toBe(3.3);
    expect(snapToStep(30, 0, 10, Number.NaN)).toBe(10);
    expect(snapToStep(3.3, 0, 10, Number.POSITIVE_INFINITY)).toBe(3.3);
  });
});
