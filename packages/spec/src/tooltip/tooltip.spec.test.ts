import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { tooltipAnatomy } from "./tooltip.anatomy.js";
import { tooltipSpec } from "./tooltip.spec.js";

describe("tooltipSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(tooltipSpec, tooltipAnatomy);
  });

  it("names every tooltip part and marks positioner/content as presence parts", () => {
    expect(tooltipAnatomy.content.selector).toBe('[data-scope="tooltip"][data-slot="content"]');
    expect(Object.values(tooltipSpec.parts).filter((part) => "owner" in part)).toEqual([]);
    expect(tooltipSpec.presence.parts).toEqual(["positioner", "content"]);
  });

  it("puts forceMount on the presence parts", () => {
    for (const slot of tooltipSpec.presence.parts) {
      expect(tooltipSpec.parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(tooltipSpec.props)).not.toContain("forceMount");
  });

  it("documents the positioner CSS variables, including the arrow's", () => {
    expect(Object.keys(tooltipSpec.parts.positioner.cssVars)).toEqual([
      "--kimak-available-width",
      "--kimak-available-height",
      "--kimak-anchor-width",
      "--kimak-anchor-height",
      "--kimak-arrow-x",
      "--kimak-arrow-y",
    ]);
  });

  it("gives the content a tooltip role and an instant marker", () => {
    expect(tooltipSpec.parts.content.role).toBe("tooltip");
    expect(tooltipSpec.parts.content.dataStates).toEqual(["open", "closed"]);
    expect(tooltipSpec.parts.content.dataAttrs).toContain("data-instant");
    expect(tooltipSpec.parts.trigger.dataStates).toEqual(["open", "closed"]);
  });

  it("binds the keyboard to the trigger: Escape dismisses, Tab leaves", () => {
    expect(
      tooltipSpec.keyboard.map((binding) => [binding.code, binding.slot, "shift" in binding]),
    ).toEqual([
      ["Escape", "trigger", false],
      ["Tab", "trigger", false],
      ["Tab", "trigger", true],
    ]);
  });

  it("opens after 700 ms, closes at once, and offsets the content by 6 px on top", () => {
    expect(tooltipSpec.props.openDelay.default).toBe("700");
    expect(tooltipSpec.props.closeDelay.default).toBe("0");
    expect(tooltipSpec.props.side.default).toBe("top");
    expect(tooltipSpec.props.sideOffset.default).toBe("6");
  });
});
