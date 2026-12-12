import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { sliderAnatomy } from "./slider.anatomy.js";
import { sliderSpec } from "./slider.spec.js";

describe("sliderSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(sliderSpec, sliderAnatomy);
  });

  it("names every slider part as a machine part", () => {
    expect(sliderAnatomy.parts).toEqual(["root", "track", "range", "thumb", "hiddenInput"]);
    expect(sliderAnatomy.thumb.selector).toBe('[data-scope="slider"][data-slot="thumb"]');
    expect(Object.values(sliderSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("makes every thumb a span with role slider and the value attributes", () => {
    expect(sliderSpec.parts.thumb.tag).toBe("span");
    expect(sliderSpec.parts.thumb.role).toBe("slider");
    expect(sliderSpec.parts.thumb.ariaAttrs).toEqual([
      "aria-valuenow",
      "aria-valuemin",
      "aria-valuemax",
      "aria-valuetext",
      "aria-orientation",
      "aria-disabled",
      "aria-readonly",
      "aria-invalid",
    ]);
    expect(sliderSpec.parts.thumb.ariaAttrs).not.toContain("aria-required");
    expect(sliderSpec.parts.hiddenInput.tag).toBe("input");
    expect(sliderSpec.parts.hiddenInput.ariaAttrs).toEqual(["aria-hidden"]);
  });

  it("has no data-state and writes the orientation on every visible part", () => {
    for (const slot of ["root", "track", "range", "thumb"] as const) {
      expect(sliderSpec.parts[slot].dataAttrs).toContain("data-orientation");
      expect(sliderSpec.parts[slot].dataAttrs).not.toContain("data-state");
    }
    expect(sliderSpec.parts.root.dataAttrs).toEqual([
      "data-orientation",
      "data-disabled",
      "data-readonly",
      "data-invalid",
      "data-dragging",
    ]);
    expect(sliderSpec.parts.thumb.dataAttrs).toContain("data-index");
    expect(sliderSpec.parts.hiddenInput.dataAttrs).toEqual([]);
  });

  it("puts the thumb index on the thumb, not on the root", () => {
    expect(Object.keys(sliderSpec.parts.thumb.props)).toEqual(["index"]);
    expect(sliderSpec.parts.thumb.props.index.default).toBe("0");
    expect(Object.keys(sliderSpec.props)).not.toContain("index");
  });

  it("models the value as an array of numbers, controllable with onValueChange", () => {
    expect(sliderSpec.props.value).toMatchObject({ type: "number[]", controlled: true });
    expect(sliderSpec.props.defaultValue.default).toBe("[min]");
    expect(sliderSpec.props.min.default).toBe("0");
    expect(sliderSpec.props.max.default).toBe("100");
    expect(sliderSpec.props.step.default).toBe("1");
    expect(sliderSpec.props.largeStep.default).toBe("step * 10");
    expect(sliderSpec.props.minStepsBetweenThumbs.default).toBe("0");
    expect(Object.keys(sliderSpec.events)).toEqual(["onValueChange", "onValueCommit"]);
  });

  it("has no required prop, because a slider always has a value", () => {
    expect(Object.keys(sliderSpec.props)).not.toContain("required");
  });

  it("lists every key on the thumb and prevents its default", () => {
    expect(
      sliderSpec.keyboard.map((binding) => [
        binding.code,
        "shift" in binding ? binding.shift : false,
        binding.slot,
        binding.preventDefault,
      ]),
    ).toEqual([
      ["ArrowRight", false, "thumb", true],
      ["ArrowLeft", false, "thumb", true],
      ["ArrowUp", false, "thumb", true],
      ["ArrowDown", false, "thumb", true],
      ["ArrowRight", true, "thumb", true],
      ["ArrowLeft", true, "thumb", true],
      ["ArrowUp", true, "thumb", true],
      ["ArrowDown", true, "thumb", true],
      ["PageUp", false, "thumb", true],
      ["PageDown", false, "thumb", true],
      ["Home", false, "thumb", true],
      ["End", false, "thumb", true],
    ]);
  });
});
