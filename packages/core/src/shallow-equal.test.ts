import { describe, expect, it } from "vitest";
import { shallowEqual } from "./shallow-equal.js";

describe("shallowEqual", () => {
  it("treats identical values and NaN as equal", () => {
    const value = { a: 1 };
    expect(shallowEqual(value, value)).toBe(true);
    expect(shallowEqual(Number.NaN, Number.NaN)).toBe(true);
    expect(shallowEqual(1, 2)).toBe(false);
    expect(shallowEqual(null, undefined)).toBe(false);
  });

  it("compares plain objects one level deep", () => {
    expect(shallowEqual({ a: 1, b: "x" }, { a: 1, b: "x" })).toBe(true);
    expect(shallowEqual({ a: 1 }, { a: 1, b: undefined })).toBe(false);
    expect(shallowEqual({ a: undefined }, { b: undefined })).toBe(false);
    expect(shallowEqual({ a: {} }, { a: {} })).toBe(false);
  });

  it("compares arrays by length and entries", () => {
    expect(shallowEqual(["a", "b"], ["a", "b"])).toBe(true);
    expect(shallowEqual(["a"], ["a", "b"])).toBe(false);
    expect(shallowEqual(["a"], { 0: "a" })).toBe(false);
  });
});
