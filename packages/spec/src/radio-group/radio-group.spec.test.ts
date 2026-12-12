import { describe, expect, it } from "vitest";
import { fieldStateDataAttrs } from "../field/field.parts.js";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { radioGroupAnatomy } from "./radio-group.anatomy.js";
import { radioGroupDataStates } from "./radio-group.parts.js";
import { radioGroupSpec } from "./radio-group.spec.js";

describe("radioGroupSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(radioGroupSpec, radioGroupAnatomy);
  });

  it("names the root, the item, the indicator, and the hidden input as machine parts", () => {
    expect(radioGroupAnatomy.parts).toEqual(["root", "item", "indicator", "hiddenInput"]);
    expect(radioGroupAnatomy.item.selector).toBe('[data-scope="radio-group"][data-slot="item"]');
    expect(Object.values(radioGroupSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("makes the root a radiogroup and every item a native button with role radio", () => {
    expect(radioGroupSpec.parts.root.tag).toBe("div");
    expect(radioGroupSpec.parts.root.role).toBe("radiogroup");
    expect(radioGroupSpec.parts.root.ariaAttrs).toEqual([
      "aria-orientation",
      "aria-required",
      "aria-readonly",
      "aria-invalid",
    ]);
    expect(radioGroupSpec.parts.item.tag).toBe("button");
    expect(radioGroupSpec.parts.item.role).toBe("radio");
    expect(radioGroupSpec.parts.item.ariaAttrs).toEqual(["aria-checked", "aria-invalid"]);
    expect(radioGroupSpec.parts.hiddenInput.tag).toBe("input");
    expect(radioGroupSpec.parts.hiddenInput.ariaAttrs).toEqual(["aria-hidden"]);
  });

  it("writes the field state flags on every visible part and data-value on items", () => {
    expect(radioGroupSpec.parts.root.dataAttrs).toEqual([
      "data-orientation",
      ...fieldStateDataAttrs,
    ]);
    expect(radioGroupSpec.parts.item.dataAttrs).toEqual([
      "data-state",
      ...fieldStateDataAttrs,
      "data-value",
    ]);
    expect(radioGroupSpec.parts.indicator.dataAttrs).toEqual([
      "data-state",
      ...fieldStateDataAttrs,
    ]);
    expect(radioGroupSpec.parts.hiddenInput.dataAttrs).toEqual([]);
    for (const slot of ["item", "indicator"] as const) {
      expect(radioGroupSpec.parts[slot].dataStates).toBe(radioGroupDataStates);
    }
    expect(radioGroupDataStates).toEqual(["checked", "unchecked"]);
  });

  it("puts value, disabled, and id on the item, not on the root", () => {
    expect(Object.keys(radioGroupSpec.parts.item.props)).toEqual(["value", "disabled", "id"]);
    expect(radioGroupSpec.parts.item.props.value.required).toBe(true);
    expect(radioGroupSpec.parts.item.props.disabled.default).toBe("false");
  });

  it("marks the indicator as the presence part with forceMount", () => {
    expect(radioGroupSpec.presence.parts).toEqual(["indicator"]);
    expect(radioGroupSpec.parts.indicator.props.forceMount.default).toBe("false");
    expect(Object.keys(radioGroupSpec.props)).not.toContain("forceMount");
  });

  it("models the value as one string, controllable with onValueChange", () => {
    expect(radioGroupSpec.props.value).toMatchObject({ type: "string", controlled: true });
    expect(radioGroupSpec.props.defaultValue.default).toBe("");
    expect(Object.keys(radioGroupSpec.props)).not.toContain("multiple");
    expect(Object.keys(radioGroupSpec.events)).toEqual(["onValueChange"]);
    expect(radioGroupSpec.events.onValueChange.payload).toBe("string");
  });

  it("accepts the form and field props of every form control", () => {
    expect(Object.keys(radioGroupSpec.props)).toEqual(
      expect.arrayContaining(["name", "form", "required", "disabled", "readOnly", "invalid"]),
    );
    expect(radioGroupSpec.props.orientation.default).toBe("vertical");
    expect(radioGroupSpec.props.loop.default).toBe("true");
  });

  it("lists every key with the part that has focus", () => {
    expect(
      radioGroupSpec.keyboard.map((binding) => [
        binding.code,
        "shift" in binding ? binding.shift : false,
        binding.slot,
        "preventDefault" in binding ? binding.preventDefault : false,
      ]),
    ).toEqual([
      ["Tab", false, "root", false],
      ["Tab", false, "item", false],
      ["Tab", true, "item", false],
      ["ArrowDown", false, "item", true],
      ["ArrowRight", false, "item", true],
      ["ArrowUp", false, "item", true],
      ["ArrowLeft", false, "item", true],
      ["Space", false, "item", false],
      ["Enter", false, "item", true],
    ]);
  });

  it("has no look vocabulary", () => {
    expect(radioGroupSpec).not.toHaveProperty("look");
  });
});
