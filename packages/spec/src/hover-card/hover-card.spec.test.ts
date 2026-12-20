import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { hoverCardAnatomy } from "./hover-card.anatomy.js";
import { hoverCardSpec } from "./hover-card.spec.js";

describe("hoverCardSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(hoverCardSpec, hoverCardAnatomy);
  });

  it("names every hover card part and marks positioner/content as presence parts", () => {
    expect(hoverCardAnatomy.content.selector).toBe(
      '[data-scope="hover-card"][data-slot="content"]',
    );
    expect(Object.values(hoverCardSpec.parts).filter((part) => "owner" in part)).toEqual([]);
    expect(hoverCardSpec.presence.parts).toEqual(["positioner", "content"]);
  });

  it("puts forceMount on the presence parts", () => {
    for (const slot of hoverCardSpec.presence.parts) {
      expect(hoverCardSpec.parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(hoverCardSpec.props)).not.toContain("forceMount");
  });

  it("documents the positioner CSS variables, including the arrow's", () => {
    expect(Object.keys(hoverCardSpec.parts.positioner.cssVars)).toEqual([
      "--kimak-available-width",
      "--kimak-available-height",
      "--kimak-anchor-width",
      "--kimak-anchor-height",
      "--kimak-arrow-x",
      "--kimak-arrow-y",
    ]);
  });

  it("makes the trigger a link without ARIA and the content a role-less card", () => {
    expect(hoverCardSpec.parts.trigger.tag).toBe("a");
    expect(hoverCardSpec.parts.trigger).not.toHaveProperty("ariaAttrs");
    expect(hoverCardSpec.parts.content).not.toHaveProperty("role");
    expect(hoverCardSpec.parts.content.dataAttrs).toEqual([
      "data-state",
      "data-side",
      "data-align",
    ]);
    expect(hoverCardSpec.parts.content.dataStates).toEqual(["open", "closed"]);
    expect(hoverCardSpec.parts.trigger.dataStates).toEqual(["open", "closed"]);
    expect(hoverCardSpec.parts.arrow.ariaAttrs).toEqual(["aria-hidden"]);
  });

  it("says that the card is supplementary", () => {
    expect(hoverCardSpec.description).toMatch(/supplementary/);
    expect(hoverCardSpec.aria[0]).toMatch(/supplementary/);
  });

  it("binds the keyboard to the trigger: Escape dismisses, Tab leaves", () => {
    expect(
      hoverCardSpec.keyboard.map((binding) => [binding.code, binding.slot, "shift" in binding]),
    ).toEqual([
      ["Escape", "trigger", false],
      ["Tab", "trigger", false],
      ["Tab", "trigger", true],
    ]);
  });

  it("opens after 700 ms, closes after 300 ms, and opens below the trigger with a 4 px gap", () => {
    expect(hoverCardSpec.props.openDelay.default).toBe("700");
    expect(hoverCardSpec.props.closeDelay.default).toBe("300");
    expect(hoverCardSpec.props.side.default).toBe("bottom");
    expect(hoverCardSpec.props.sideOffset.default).toBe("4");
  });

  it("has no tooltip-only props: no group, no press rule", () => {
    expect(Object.keys(hoverCardSpec.props)).not.toContain("closeOnPointerDown");
  });
});
