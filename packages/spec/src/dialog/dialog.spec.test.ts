import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { dialogAnatomy } from "./dialog.anatomy.js";
import { dialogContentAttrs } from "./dialog.look.js";
import { dialogSpec } from "./dialog.spec.js";

describe("dialogSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(dialogSpec, dialogAnatomy);
  });

  it("names every dialog part, with no root, and marks overlay/content as presence parts", () => {
    expect(dialogAnatomy.parts).toEqual([
      "trigger",
      "overlay",
      "content",
      "header",
      "title",
      "description",
      "footer",
      "close",
    ]);
    expect(dialogAnatomy.content.selector).toBe('[data-scope="dialog"][data-slot="content"]');
    expect(Object.values(dialogSpec.parts).filter((part) => "owner" in part)).toEqual([]);
    expect(dialogSpec.presence.parts).toEqual(["overlay", "content"]);
  });

  it("puts forceMount on the presence parts", () => {
    for (const slot of dialogSpec.presence.parts) {
      expect(dialogSpec.parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(dialogSpec.props)).not.toContain("forceMount");
  });

  it("gives the content the dialog role and lists the states of the stateful parts", () => {
    expect(dialogSpec.parts.content.role).toBe("dialog");
    for (const slot of ["trigger", "overlay", "content"] as const) {
      expect(dialogSpec.parts[slot].dataStates).toEqual(["open", "closed"]);
    }
  });

  it("binds dialog keyboard to the trigger and the content", () => {
    expect(
      dialogSpec.keyboard.map((binding) => [
        binding.code,
        binding.slot,
        "shift" in binding ? binding.shift : false,
      ]),
    ).toEqual([
      ["Enter", "trigger", false],
      ["Space", "trigger", false],
      ["Escape", "content", false],
      ["Tab", "content", false],
      ["Tab", "content", true],
    ]);
  });

  it("documents the behavior defaults", () => {
    expect(dialogSpec.props.modal.default).toBe("true");
    expect(dialogSpec.props.closeOnEscape.default).toBe("true");
    expect(dialogSpec.props.closeOnInteractOutside.default).toBe("true");
    expect(dialogSpec.props.defaultOpen.default).toBe("false");
    expect(dialogSpec.props.open.controlled).toBe(true);
  });
});

describe("dialogContentAttrs", () => {
  it("emits the content anatomy attrs", () => {
    expect(dialogContentAttrs()).toEqual({
      "data-scope": "dialog",
      "data-slot": "content",
    });
  });
});
