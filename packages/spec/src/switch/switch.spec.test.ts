import { describe, expect, it } from "vitest";
import { fieldStateDataAttrs } from "../field/field.parts.js";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { switchAnatomy } from "./switch.anatomy.js";
import { switchAttrs, switchSizes } from "./switch.look.js";
import { switchDataStates } from "./switch.parts.js";
import { switchSpec } from "./switch.spec.js";

describe("switchSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(switchSpec, switchAnatomy);
  });

  it("names every switch part as a machine part", () => {
    expect(switchAnatomy.parts).toEqual(["root", "thumb", "hiddenInput"]);
    expect(switchAnatomy.thumb.selector).toBe('[data-scope="switch"][data-slot="thumb"]');
    expect(switchAnatomy.hiddenInput.selector).toBe(
      '[data-scope="switch"][data-slot="hiddenInput"]',
    );
    expect(Object.values(switchSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("makes the root a native button with role switch", () => {
    expect(switchSpec.parts.root.tag).toBe("button");
    expect(switchSpec.parts.root.role).toBe("switch");
    expect(switchSpec.parts.root.ariaAttrs).toEqual([
      "aria-checked",
      "aria-required",
      "aria-readonly",
      "aria-invalid",
    ]);
    expect(switchSpec.parts.thumb.ariaAttrs).toEqual(["aria-hidden"]);
    expect(switchSpec.parts.hiddenInput.tag).toBe("input");
  });

  it("writes data-state and the field state flags on the root and the thumb", () => {
    for (const slot of ["root", "thumb"] as const) {
      expect(switchSpec.parts[slot].dataAttrs).toEqual(["data-state", ...fieldStateDataAttrs]);
      expect(switchSpec.parts[slot].dataStates).toBe(switchDataStates);
    }
    expect(switchDataStates).toEqual(["checked", "unchecked"]);
    expect(switchSpec.parts.hiddenInput.dataAttrs).toEqual([]);
  });

  it("always renders the thumb", () => {
    expect("presence" in switchSpec).toBe(false);
  });

  it("makes checked controllable with onCheckedChange", () => {
    expect(switchSpec.props.checked.controlled).toBe(true);
    expect(switchSpec.props.defaultChecked.default).toBe("false");
    expect(Object.keys(switchSpec.events)).toEqual(["onCheckedChange"]);
  });

  it("toggles on Space and Enter on the root without preventing either", () => {
    expect(
      switchSpec.keyboard.map((binding) => [
        binding.code,
        binding.slot,
        "preventDefault" in binding ? binding.preventDefault : false,
      ]),
    ).toEqual([
      ["Space", "root", false],
      ["Enter", "root", false],
    ]);
  });

  it("declares size as look vocabulary on the root", () => {
    expect(switchSpec.look.size.values).toBe(switchSizes);
    expect(switchSizes).toEqual(["sm", "md"]);
    expect(switchSpec.look.size.default).toBe("md");
    expect(Object.keys(switchSpec.props)).not.toContain("size");
  });
});

describe("switchAttrs", () => {
  it("emits the root anatomy and data-size only when size is set", () => {
    expect(switchAttrs()).toEqual({ "data-scope": "switch", "data-slot": "root" });
    expect(switchAttrs({ size: "sm" })).toEqual({
      "data-scope": "switch",
      "data-slot": "root",
      "data-size": "sm",
    });
  });
});
