import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { collapsibleAnatomy } from "./collapsible.anatomy.js";
import { collapsibleDataStates } from "./collapsible.parts.js";
import { collapsibleSpec } from "./collapsible.spec.js";

describe("collapsibleSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(collapsibleSpec, collapsibleAnatomy);
  });

  it("names every collapsible part as a machine part", () => {
    expect(collapsibleAnatomy.parts).toEqual(["root", "trigger", "content"]);
    expect(collapsibleAnatomy.content.selector).toBe(
      '[data-scope="collapsible"][data-slot="content"]',
    );
    expect(Object.values(collapsibleSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("writes data-state and data-disabled on every part", () => {
    for (const slot of collapsibleAnatomy.parts) {
      expect(collapsibleSpec.parts[slot].dataAttrs).toEqual(["data-state", "data-disabled"]);
      expect(collapsibleSpec.parts[slot].dataStates).toBe(collapsibleDataStates);
    }
    expect(collapsibleDataStates).toEqual(["open", "closed"]);
  });

  it("gives the trigger aria-expanded and aria-controls and the content no role", () => {
    expect(collapsibleSpec.parts.trigger.tag).toBe("button");
    expect(collapsibleSpec.parts.trigger.ariaAttrs).toEqual(["aria-expanded", "aria-controls"]);
    expect("role" in collapsibleSpec.parts.content).toBe(false);
    expect("ariaAttrs" in collapsibleSpec.parts.content).toBe(false);
  });

  it("marks the content as the presence part and puts forceMount on it", () => {
    expect(collapsibleSpec.presence.parts).toEqual(["content"]);
    expect(collapsibleSpec.parts.content.props.forceMount.default).toBe("false");
    expect(Object.keys(collapsibleSpec.props)).not.toContain("forceMount");
  });

  it("documents the content size CSS variables", () => {
    expect(Object.keys(collapsibleSpec.parts.content.cssVars)).toEqual([
      "--kimak-collapsible-content-height",
      "--kimak-collapsible-content-width",
    ]);
  });

  it("makes open controllable with onOpenChange", () => {
    expect(collapsibleSpec.props.open.controlled).toBe(true);
    expect(collapsibleSpec.props.defaultOpen.default).toBe("false");
    expect(collapsibleSpec.props.disabled.default).toBe("false");
    expect(Object.keys(collapsibleSpec.events)).toEqual(["onOpenChange"]);
  });

  it("toggles on Enter and Space on the trigger and prevents neither", () => {
    expect(
      collapsibleSpec.keyboard.map((binding) => [
        binding.code,
        binding.slot,
        "preventDefault" in binding ? binding.preventDefault : false,
      ]),
    ).toEqual([
      ["Enter", "trigger", false],
      ["Space", "trigger", false],
    ]);
  });

  it("has no look vocabulary", () => {
    expect("look" in collapsibleSpec).toBe(false);
  });
});
