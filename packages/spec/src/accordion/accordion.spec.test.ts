import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { accordionAnatomy } from "./accordion.anatomy.js";
import { accordionDataStates } from "./accordion.parts.js";
import { accordionSpec } from "./accordion.spec.js";

describe("accordionSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(accordionSpec, accordionAnatomy);
  });

  it("names the root, item, header, trigger, content, and body as machine parts", () => {
    expect(accordionAnatomy.parts).toEqual([
      "root",
      "item",
      "header",
      "trigger",
      "content",
      "body",
    ]);
    expect(accordionAnatomy.trigger.selector).toBe('[data-scope="accordion"][data-slot="trigger"]');
    expect(Object.values(accordionSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("gives the header a heading, the trigger a button, and the content the region role", () => {
    expect(accordionSpec.parts.root).toMatchObject({ tag: "div", dataAttrs: expect.any(Array) });
    expect(accordionSpec.parts.root).not.toHaveProperty("role");
    expect(accordionSpec.parts.header.tag).toBe("h3");
    expect(accordionSpec.parts.header.description).toContain("render");
    expect(accordionSpec.parts.trigger.tag).toBe("button");
    expect(accordionSpec.parts.trigger.ariaAttrs).toEqual(["aria-expanded", "aria-controls"]);
    expect(accordionSpec.parts.content).toMatchObject({ tag: "div", role: "region" });
    expect(accordionSpec.parts.content.ariaAttrs).toEqual(["aria-labelledby"]);
    expect(accordionSpec.parts.body).toMatchObject({ tag: "div", dataAttrs: [] });
  });

  it("states open and closed on the item, header, trigger, and content", () => {
    expect(accordionDataStates).toEqual(["open", "closed"]);
    for (const slot of ["item", "header", "trigger", "content"] as const) {
      expect(accordionSpec.parts[slot].dataAttrs).toContain("data-state");
      expect(accordionSpec.parts[slot].dataStates).toBe(accordionDataStates);
    }
    expect(accordionSpec.parts.root.dataAttrs).not.toContain("data-state");
  });

  it("writes data-disabled and data-orientation where the design lists them", () => {
    expect(accordionSpec.parts.root.dataAttrs).toEqual(["data-orientation", "data-disabled"]);
    expect(accordionSpec.parts.item.dataAttrs).toEqual([
      "data-state",
      "data-disabled",
      "data-orientation",
    ]);
    expect(accordionSpec.parts.header.dataAttrs).toEqual(["data-state"]);
    expect(accordionSpec.parts.trigger.dataAttrs).toEqual([
      "data-state",
      "data-disabled",
      "data-orientation",
      "data-value",
    ]);
    expect(accordionSpec.parts.content.dataAttrs).toEqual([
      "data-state",
      "data-disabled",
      "data-orientation",
    ]);
  });

  it("puts value, disabled, and forceMount on the parts, not on the root", () => {
    expect(Object.keys(accordionSpec.parts.item.props)).toEqual(["value", "disabled"]);
    expect(accordionSpec.parts.item.props.value.required).toBe(true);
    expect(Object.keys(accordionSpec.parts.content.props)).toEqual(["forceMount"]);
    expect(Object.keys(accordionSpec.props)).not.toContain("forceMount");
  });

  it("makes the content the presence part", () => {
    expect(accordionSpec.presence).toEqual({ parts: ["content"], forceMount: false });
  });

  it("documents the content size CSS variables under the accordion's names", () => {
    expect(Object.keys(accordionSpec.parts.content.cssVars)).toEqual([
      "--kimak-accordion-content-height",
      "--kimak-accordion-content-width",
    ]);
  });

  it("models the value as an array, controllable with onValueChange", () => {
    expect(accordionSpec.props.value).toMatchObject({ type: "string[]", controlled: true });
    expect(accordionSpec.props.defaultValue).toMatchObject({ type: "string[]", default: "[]" });
    expect(accordionSpec.props.multiple.default).toBe("false");
    expect(Object.keys(accordionSpec.events)).toEqual(["onValueChange"]);
    expect(accordionSpec.events.onValueChange.payload).toBe("string[]");
  });

  it("defaults to an enabled, vertical, looping accordion", () => {
    expect(accordionSpec.props.disabled.default).toBe("false");
    expect(accordionSpec.props.orientation.default).toBe("vertical");
    expect(accordionSpec.props.loop.default).toBe("true");
  });

  it("has no look", () => {
    expect(accordionSpec).not.toHaveProperty("look");
  });

  it("lists every key with the part that has focus, and no Tab row because every trigger is a tab stop", () => {
    expect(
      accordionSpec.keyboard.map((binding) => [
        binding.code,
        binding.slot,
        "preventDefault" in binding ? binding.preventDefault : false,
      ]),
    ).toEqual([
      ["Enter", "trigger", false],
      ["Space", "trigger", false],
      ["ArrowDown", "trigger", true],
      ["ArrowUp", "trigger", true],
      ["ArrowRight", "trigger", true],
      ["ArrowLeft", "trigger", true],
      ["Home", "trigger", true],
      ["End", "trigger", true],
    ]);
  });
});
