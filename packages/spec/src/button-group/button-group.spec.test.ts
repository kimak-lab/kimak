import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { buttonGroupAnatomy } from "./button-group.anatomy.js";
import {
  buttonGroupAttrs,
  buttonGroupSeparatorAttrs,
  buttonGroupTextAttrs,
} from "./button-group.look.js";
import { buttonGroupSpec } from "./button-group.spec.js";

describe("buttonGroupSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(buttonGroupSpec, buttonGroupAnatomy);
  });

  it("names every button group part as a look-only styling surface", () => {
    expect(buttonGroupSpec.kind).toBe("look");
    expect(buttonGroupAnatomy.parts).toEqual(["root", "separator", "text"]);
    expect(buttonGroupAnatomy.separator.selector).toBe(
      '[data-scope="button-group"][data-slot="separator"]',
    );
    expect(buttonGroupAnatomy.text.attrs()).toEqual({
      "data-scope": "button-group",
      "data-slot": "text",
    });
  });

  it("declares the group and separator roles and no keys", () => {
    expect(buttonGroupSpec.parts.root.role).toBe("group");
    expect(buttonGroupSpec.parts.separator.role).toBe("separator");
    expect(buttonGroupSpec.parts.separator.ariaAttrs).toEqual(["aria-orientation"]);
    expect(buttonGroupSpec.keyboard).toEqual([]);
  });
});

describe("button group attrs", () => {
  it("defaults root orientation to horizontal", () => {
    expect(buttonGroupAttrs()).toEqual({
      "data-scope": "button-group",
      "data-slot": "root",
      "data-orientation": "horizontal",
    });
    expect(buttonGroupAttrs({ orientation: "vertical" })["data-orientation"]).toBe("vertical");
  });

  it("defaults separator orientation to vertical", () => {
    expect(buttonGroupSeparatorAttrs()).toEqual({
      "data-scope": "button-group",
      "data-slot": "separator",
      "data-orientation": "vertical",
    });
    expect(buttonGroupSeparatorAttrs({ orientation: "horizontal" })["data-orientation"]).toBe(
      "horizontal",
    );
  });

  it("emits only anatomy attrs for text", () => {
    expect(buttonGroupTextAttrs()).toEqual({
      "data-scope": "button-group",
      "data-slot": "text",
    });
  });
});
