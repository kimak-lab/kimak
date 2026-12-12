import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { tabsAnatomy } from "./tabs.anatomy.js";
import { tabsDataStates } from "./tabs.parts.js";
import { tabsSpec } from "./tabs.spec.js";
import { tabsActivationModes } from "./tabs.types.js";

describe("tabsSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(tabsSpec, tabsAnatomy);
  });

  it("names the root, list, trigger, and content as machine parts", () => {
    expect(tabsAnatomy.parts).toEqual(["root", "list", "trigger", "content"]);
    expect(tabsAnatomy.trigger.selector).toBe('[data-scope="tabs"][data-slot="trigger"]');
    expect(Object.values(tabsSpec.parts).filter((part) => "owner" in part)).toEqual([]);
  });

  it("gives the list the tablist role, the trigger the tab role, and the content the tabpanel role", () => {
    expect(tabsSpec.parts.root.tag).toBe("div");
    expect(tabsSpec.parts.root).not.toHaveProperty("role");
    expect(tabsSpec.parts.list).toMatchObject({ tag: "div", role: "tablist" });
    expect(tabsSpec.parts.list.ariaAttrs).toEqual(["aria-orientation"]);
    expect(tabsSpec.parts.trigger).toMatchObject({ tag: "button", role: "tab" });
    expect(tabsSpec.parts.trigger.ariaAttrs).toEqual(["aria-selected", "aria-controls"]);
    expect(tabsSpec.parts.content).toMatchObject({ tag: "div", role: "tabpanel" });
    expect(tabsSpec.parts.content.ariaAttrs).toEqual(["aria-labelledby"]);
  });

  it("writes data-orientation on every part, and data-value on triggers so the DOM gives the tab order", () => {
    for (const part of Object.values(tabsSpec.parts)) {
      expect(part.dataAttrs).toContain("data-orientation");
    }
    expect(tabsSpec.parts.trigger.dataAttrs).toEqual([
      "data-state",
      "data-disabled",
      "data-orientation",
      "data-value",
    ]);
    expect(tabsSpec.parts.content.dataAttrs).toEqual(["data-state", "data-orientation"]);
  });

  it("states active and inactive on triggers and content", () => {
    expect(tabsDataStates).toEqual(["active", "inactive"]);
    expect(tabsSpec.parts.trigger.dataStates).toBe(tabsDataStates);
    expect(tabsSpec.parts.content.dataStates).toBe(tabsDataStates);
  });

  it("puts value, disabled, and forceMount on the parts, not on the root", () => {
    expect(Object.keys(tabsSpec.parts.trigger.props)).toEqual(["value", "disabled"]);
    expect(Object.keys(tabsSpec.parts.content.props)).toEqual(["value", "forceMount"]);
    expect(tabsSpec.parts.trigger.props.value.required).toBe(true);
    expect(tabsSpec.parts.content.props.value.required).toBe(true);
    expect(Object.keys(tabsSpec.props)).not.toContain("forceMount");
  });

  it("models the value as a string, controllable with onValueChange", () => {
    expect(tabsSpec.props.value).toMatchObject({ type: "string", controlled: true });
    expect(tabsSpec.props.defaultValue.type).toBe("string");
    expect(tabsSpec.props.defaultValue).not.toHaveProperty("default");
    expect(Object.keys(tabsSpec.events)).toEqual(["onValueChange"]);
    expect(tabsSpec.events.onValueChange.payload).toBe("string");
  });

  it("defaults to a horizontal, looping, automatically activated list", () => {
    expect(tabsSpec.props.orientation.default).toBe("horizontal");
    expect(tabsSpec.props.loop.default).toBe("true");
    expect(tabsSpec.props.activationMode.default).toBe("automatic");
    expect(tabsActivationModes).toEqual(["automatic", "manual"]);
  });

  it("makes the content the presence part", () => {
    expect(tabsSpec.presence).toEqual({ parts: ["content"], forceMount: false });
  });

  it("has no look", () => {
    expect(tabsSpec).not.toHaveProperty("look");
  });

  it("lists every key with the part that has focus", () => {
    expect(
      tabsSpec.keyboard.map((binding) => [
        binding.code,
        "shift" in binding ? binding.shift : false,
        binding.slot,
        "preventDefault" in binding ? binding.preventDefault : false,
      ]),
    ).toEqual([
      ["Tab", false, "list", false],
      ["Tab", false, "trigger", false],
      ["Tab", true, "trigger", false],
      ["ArrowRight", false, "trigger", true],
      ["ArrowLeft", false, "trigger", true],
      ["ArrowDown", false, "trigger", true],
      ["ArrowUp", false, "trigger", true],
      ["Home", false, "trigger", true],
      ["End", false, "trigger", true],
      ["Space", false, "trigger", false],
      ["Enter", false, "trigger", false],
    ]);
  });
});
