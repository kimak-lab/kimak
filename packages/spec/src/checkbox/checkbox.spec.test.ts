import { describe, expect, it } from "vitest";
import { fieldStateDataAttrs } from "../field/field.parts.js";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { checkboxAnatomy } from "./checkbox.anatomy.js";
import { checkboxDataStates } from "./checkbox.parts.js";
import { checkboxSpec } from "./checkbox.spec.js";

describe("checkboxSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(checkboxSpec, checkboxAnatomy);
  });

  it("names every checkbox part as a machine part", () => {
    expect(checkboxAnatomy.parts).toEqual(["root", "indicator", "hiddenInput"]);
    expect(checkboxAnatomy.hiddenInput.selector).toBe(
      '[data-scope="checkbox"][data-slot="hiddenInput"]',
    );
    expect(Object.values(checkboxSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("makes the root a native button with role checkbox", () => {
    expect(checkboxSpec.parts.root.tag).toBe("button");
    expect(checkboxSpec.parts.root.role).toBe("checkbox");
    expect(checkboxSpec.parts.root.ariaAttrs).toEqual([
      "aria-checked",
      "aria-required",
      "aria-readonly",
      "aria-invalid",
    ]);
    expect(checkboxSpec.parts.hiddenInput.tag).toBe("input");
  });

  it("writes data-state and the field state flags on the root and the indicator", () => {
    for (const slot of ["root", "indicator"] as const) {
      expect(checkboxSpec.parts[slot].dataAttrs).toEqual(["data-state", ...fieldStateDataAttrs]);
      expect(checkboxSpec.parts[slot].dataStates).toBe(checkboxDataStates);
    }
    expect(checkboxDataStates).toEqual(["checked", "unchecked", "indeterminate"]);
    expect(checkboxSpec.parts.hiddenInput.dataAttrs).toEqual([]);
  });

  it("marks the indicator as the presence part with forceMount", () => {
    expect(checkboxSpec.presence.parts).toEqual(["indicator"]);
    expect(checkboxSpec.parts.indicator.props.forceMount.default).toBe("false");
    expect(Object.keys(checkboxSpec.props)).not.toContain("forceMount");
  });

  it("makes checked controllable with onCheckedChange", () => {
    expect(checkboxSpec.props.checked.controlled).toBe(true);
    expect(checkboxSpec.props.defaultChecked.default).toBe("false");
    expect(Object.keys(checkboxSpec.events)).toEqual(["onCheckedChange"]);
  });

  it("toggles on Space and prevents Enter on the root", () => {
    expect(
      checkboxSpec.keyboard.map((binding) => [
        binding.code,
        binding.slot,
        "preventDefault" in binding ? binding.preventDefault : false,
      ]),
    ).toEqual([
      ["Space", "root", false],
      ["Enter", "root", true],
    ]);
  });
});
