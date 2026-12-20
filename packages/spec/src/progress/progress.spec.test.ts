import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { progressAnatomy } from "./progress.anatomy.js";
import {
  progressAttrs,
  progressIndicatorAttrs,
  progressSizes,
  resolveProgress,
} from "./progress.look.js";
import { progressDataStates } from "./progress.parts.js";
import { progressSpec } from "./progress.spec.js";

describe("progressSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(progressSpec, progressAnatomy);
  });

  it("is a look-only progressbar with a decorative indicator and no keys", () => {
    expect(progressSpec.kind).toBe("look");
    expect(progressAnatomy.parts).toEqual(["root", "indicator"]);
    expect(progressSpec.parts.root.tag).toBe("div");
    expect(progressSpec.parts.root.role).toBe("progressbar");
    expect(progressSpec.parts.indicator.tag).toBe("div");
    expect(progressSpec.parts.indicator.dataAttrs).toEqual([]);
    expect(progressSpec.keyboard).toEqual([]);
  });

  it("lists what the root emits", () => {
    expect(progressSpec.parts.root.dataAttrs).toEqual(["data-state", "data-value", "data-max"]);
    expect(progressSpec.parts.root.dataStates).toBe(progressDataStates);
    expect(progressDataStates).toEqual(["indeterminate", "loading", "complete"]);
    expect(progressSpec.parts.root.ariaAttrs).toEqual([
      "aria-valuemin",
      "aria-valuemax",
      "aria-valuenow",
    ]);
    expect(Object.keys(progressSpec.parts.root.cssVars)).toEqual(["--kimak-progress-value"]);
  });

  it("takes value and max, with 100 as the default max", () => {
    expect(Object.keys(progressSpec.props)).toEqual(["value", "max"]);
    expect(progressSpec.props.max.default).toBe("100");
    expect(progressSpec.events).toEqual({});
  });

  it("declares size as look vocabulary, not a prop", () => {
    expect(progressSpec.look.size.values).toBe(progressSizes);
    expect(progressSizes).toEqual(["sm", "md"]);
    expect(progressSpec.look.size.default).toBe("md");
    expect(Object.keys(progressSpec.props)).not.toContain("size");
  });

  it("asks for an accessible name in the ARIA notes", () => {
    expect(progressSpec.aria.join(" ")).toMatch(/aria-label/);
    expect(progressSpec.aria.join(" ")).toMatch(/aria-labelledby/);
    expect(progressSpec.aria.join(" ")).toMatch(/aria-valuetext/);
  });
});

describe("resolveProgress", () => {
  it("is loading between 0 and max", () => {
    expect(resolveProgress({ value: 42 })).toEqual({
      state: "loading",
      value: 42,
      max: 100,
      percent: 42,
    });
    expect(resolveProgress({ value: 0 })).toMatchObject({ state: "loading", value: 0, percent: 0 });
  });

  it("is complete at max", () => {
    expect(resolveProgress({ value: 100 })).toMatchObject({ state: "complete", percent: 100 });
    expect(resolveProgress({ value: 8, max: 8 })).toMatchObject({ state: "complete", value: 8 });
  });

  it("clamps a value outside the range", () => {
    expect(resolveProgress({ value: 150 })).toMatchObject({ state: "complete", value: 100 });
    expect(resolveProgress({ value: -5 })).toMatchObject({
      state: "loading",
      value: 0,
      percent: 0,
    });
    expect(resolveProgress({ value: 12, max: 10 })).toMatchObject({ value: 10, percent: 100 });
  });

  it("measures the percentage against max and rounds it to two decimals", () => {
    expect(resolveProgress({ value: 3, max: 8 }).percent).toBe(37.5);
    expect(resolveProgress({ value: 1, max: 3 }).percent).toBe(33.33);
  });

  it.each([
    ["null", { value: null }],
    ["undefined", { value: undefined }],
    ["no props", {}],
    ["NaN", { value: Number.NaN }],
    ["Infinity", { value: Number.POSITIVE_INFINITY }],
    ["-Infinity", { value: Number.NEGATIVE_INFINITY }],
  ])("is indeterminate for %s", (_name, props) => {
    expect(resolveProgress(props)).toEqual({
      state: "indeterminate",
      value: null,
      max: 100,
      percent: null,
    });
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    "is indeterminate, with max read as 100, when max is %s",
    (max) => {
      expect(resolveProgress({ value: 30, max })).toEqual({
        state: "indeterminate",
        value: null,
        max: 100,
        percent: null,
      });
    },
  );
});

describe("progressAttrs", () => {
  it("writes the anatomy, the role, and the ARIA values for a value", () => {
    expect(progressAttrs({ value: 42 })).toEqual({
      "data-scope": "progress",
      "data-slot": "root",
      role: "progressbar",
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": 42,
      "data-state": "loading",
      "data-value": "42",
      "data-max": "100",
      style: { "--kimak-progress-value": "42%" },
    });
  });

  it("sizes against max", () => {
    expect(progressAttrs({ value: 3, max: 4 })).toMatchObject({
      "aria-valuemax": 4,
      "aria-valuenow": 3,
      "data-max": "4",
      "data-value": "3",
      style: { "--kimak-progress-value": "75%" },
    });
  });

  it("is complete at max and clamps above it", () => {
    expect(progressAttrs({ value: 100 })["data-state"]).toBe("complete");
    expect(progressAttrs({ value: 180 })).toMatchObject({
      "data-state": "complete",
      "aria-valuenow": 100,
      "data-value": "100",
      style: { "--kimak-progress-value": "100%" },
    });
    expect(progressAttrs({ value: -3 })).toMatchObject({
      "data-state": "loading",
      "aria-valuenow": 0,
      style: { "--kimak-progress-value": "0%" },
    });
  });

  it("leaves out the value, the ARIA value, and the variable while indeterminate", () => {
    const attrs = progressAttrs();
    expect(attrs).toEqual({
      "data-scope": "progress",
      "data-slot": "root",
      role: "progressbar",
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "data-state": "indeterminate",
      "data-max": "100",
    });
    expect(attrs).not.toHaveProperty("aria-valuenow");
    expect(attrs).not.toHaveProperty("data-value");
    expect(attrs).not.toHaveProperty("style");
    expect(progressAttrs({ value: null })).toEqual(attrs);
  });

  it("falls back to indeterminate on invalid input", () => {
    for (const input of [{ value: Number.NaN }, { value: 5, max: 0 }, { value: 5, max: -2 }]) {
      const attrs = progressAttrs(input);
      expect(attrs["data-state"]).toBe("indeterminate");
      expect(attrs).not.toHaveProperty("aria-valuenow");
      expect(attrs["aria-valuemax"]).toBe(100);
    }
  });

  it.each(progressSizes)("writes the %s size as data-size", (size) => {
    expect(progressAttrs({ value: 1, size })["data-size"]).toBe(size);
  });

  it("writes no data-size when size is omitted", () => {
    expect(progressAttrs({ value: 1 })).not.toHaveProperty("data-size");
  });
});

describe("progressIndicatorAttrs", () => {
  it("writes the anatomy only", () => {
    expect(progressIndicatorAttrs()).toEqual({
      "data-scope": "progress",
      "data-slot": "indicator",
    });
  });
});
