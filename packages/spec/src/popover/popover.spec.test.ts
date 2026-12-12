import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { popoverAnatomy } from "./popover.anatomy.js";
import { popoverContentAttrs } from "./popover.look.js";
import { popoverSpec } from "./popover.spec.js";

describe("popoverSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(popoverSpec, popoverAnatomy);
  });

  it("names every popover part and marks positioner/content as presence parts", () => {
    expect(popoverAnatomy.content.selector).toBe('[data-scope="popover"][data-slot="content"]');
    expect(Object.values(popoverSpec.parts).filter((part) => "owner" in part)).toEqual([]);
    expect(popoverSpec.presence.parts).toEqual(["positioner", "content"]);
  });

  it("puts forceMount on the presence parts", () => {
    for (const slot of popoverSpec.presence.parts) {
      expect(popoverSpec.parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(popoverSpec.props)).not.toContain("forceMount");
  });

  it("documents the positioner CSS variables", () => {
    expect(Object.keys(popoverSpec.parts.positioner.cssVars)).toEqual([
      "--kimak-available-width",
      "--kimak-available-height",
      "--kimak-anchor-width",
      "--kimak-anchor-height",
    ]);
  });

  it("binds popover keyboard to trigger toggle and content dismiss", () => {
    expect(popoverSpec.keyboard.map((binding) => [binding.code, binding.slot])).toEqual([
      ["Enter", "trigger"],
      ["Space", "trigger"],
      ["Escape", "content"],
      ["Tab", "content"],
    ]);
  });
});

describe("popoverContentAttrs", () => {
  it("emits the content anatomy attrs", () => {
    expect(popoverContentAttrs()).toEqual({
      "data-scope": "popover",
      "data-slot": "content",
    });
  });
});
