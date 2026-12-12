import { describe, expect, it } from "vitest";
import { mergeProps } from "./merge-props.js";

describe("mergeProps", () => {
  it("extends a part's style object with a consumer's style string", () => {
    const merged = mergeProps(
      { style: { position: "absolute", width: "1px" } },
      { style: "color: red; width: 2px" },
    );
    expect(merged.style).toEqual({ position: "absolute", width: "2px", color: "red" });
  });

  it("merges style arrays", () => {
    const merged = mergeProps({ style: { top: 0 } }, { style: [{ left: 0 }, "z-index: 60"] });
    expect(merged.style).toEqual({ top: 0, left: 0, "z-index": "60" });
  });

  it("joins class strings, arrays, and objects", () => {
    const merged = mergeProps(
      { class: "part" },
      { class: ["one", { two: true, three: false }] },
      { class: { four: true } },
    );
    expect(merged.class).toBe("part one two four");
  });

  it("returns the same result as core for plain bags", () => {
    const onClick = () => undefined;
    const merged = mergeProps({ id: "a", onClick }, { id: "b" }, undefined);
    expect(merged).toEqual({ id: "b", onClick });
  });

  it("does not mutate the bags it normalizes", () => {
    const bag = { style: "color: red", class: ["a"] };
    mergeProps({ style: { top: 0 } }, bag);
    expect(bag).toEqual({ style: "color: red", class: ["a"] });
  });
});
