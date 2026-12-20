import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { dialogAnatomy } from "../dialog/dialog.anatomy.js";
import { dialogSpec } from "../dialog/dialog.spec.js";
import { sheetAnatomy } from "./sheet.anatomy.js";
import { sheetContentAttrs, sheetSides } from "./sheet.look.js";
import { sheetSpec } from "./sheet.spec.js";

describe("sheetSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(sheetSpec, sheetAnatomy);
  });

  it("has the parts of the dialog under the sheet scope, with no root", () => {
    expect(sheetAnatomy.parts).toEqual(dialogAnatomy.parts);
    expect(sheetAnatomy.content.selector).toBe('[data-scope="sheet"][data-slot="content"]');
    expect(Object.values(sheetSpec.parts).filter((part) => "owner" in part)).toEqual([]);
    expect(sheetSpec.presence.parts).toEqual(["overlay", "content"]);
  });

  it("puts forceMount on the presence parts", () => {
    for (const slot of sheetSpec.presence.parts) {
      expect(sheetSpec.parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(sheetSpec.props)).not.toContain("forceMount");
  });

  it("gives the content the dialog role and lists the states of the stateful parts", () => {
    expect(sheetSpec.parts.content.role).toBe("dialog");
    for (const slot of ["trigger", "overlay", "content"] as const) {
      expect(sheetSpec.parts[slot].dataStates).toEqual(["open", "closed"]);
    }
  });

  it("has the props, events, and keyboard of the dialog", () => {
    expect(Object.keys(sheetSpec.props)).toEqual(Object.keys(dialogSpec.props));
    for (const [name, prop] of Object.entries(sheetSpec.props)) {
      const dialogProp = dialogSpec.props[name as keyof typeof dialogSpec.props];
      expect("default" in prop ? prop.default : undefined).toBe(
        "default" in dialogProp ? dialogProp.default : undefined,
      );
    }
    expect(Object.keys(sheetSpec.events)).toEqual(Object.keys(dialogSpec.events));
    const keys = (bindings: readonly { code: string; slot: string; preventDefault?: boolean }[]) =>
      bindings.map((binding) => [binding.code, binding.slot, binding.preventDefault ?? false]);
    expect(keys(sheetSpec.keyboard)).toEqual(keys(dialogSpec.keyboard));
  });

  it("describes the side look prop on the content, defaulting to right", () => {
    expect(sheetSides).toEqual(["top", "right", "bottom", "left"]);
    expect(sheetSpec.look.side).toMatchObject({
      attr: "data-side",
      slot: "content",
      default: "right",
      reflectDefault: true,
    });
    expect(Object.keys(sheetSpec.props)).not.toContain("side");
  });
});

describe("sheetContentAttrs", () => {
  it("emits the content anatomy attrs and reflects the default side", () => {
    expect(sheetContentAttrs()).toEqual({
      "data-scope": "sheet",
      "data-slot": "content",
      "data-side": "right",
    });
  });

  it.each(sheetSides)("writes data-side=%s", (side) => {
    expect(sheetContentAttrs({ side })["data-side"]).toBe(side);
  });
});
