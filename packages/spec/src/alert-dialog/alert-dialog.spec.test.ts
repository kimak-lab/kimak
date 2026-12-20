import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { dialogAnatomy } from "../dialog/dialog.anatomy.js";
import { alertDialogAnatomy } from "./alert-dialog.anatomy.js";
import { buttonSizes, buttonVariants } from "../button/button.look.js";
import {
  alertDialogActionAttrs,
  alertDialogCancelAttrs,
  alertDialogContentAttrs,
} from "./alert-dialog.look.js";
import { alertDialogSpec } from "./alert-dialog.spec.js";

describe("alertDialogSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(alertDialogSpec, alertDialogAnatomy);
  });

  it("has the dialog parts, with the action and the cancel button instead of close", () => {
    expect(alertDialogAnatomy.parts).toEqual([
      "trigger",
      "overlay",
      "content",
      "header",
      "title",
      "description",
      "footer",
      "action",
      "cancel",
    ]);
    expect(alertDialogAnatomy.parts).toEqual(
      expect.arrayContaining(dialogAnatomy.parts.filter((part) => part !== "close")),
    );
    expect(alertDialogAnatomy.content.selector).toBe(
      '[data-scope="alert-dialog"][data-slot="content"]',
    );
    expect(Object.values(alertDialogSpec.parts).filter((part) => "owner" in part)).toEqual([]);
    expect(alertDialogSpec.presence.parts).toEqual(["overlay", "content"]);
  });

  it("puts forceMount on the presence parts", () => {
    for (const slot of alertDialogSpec.presence.parts) {
      expect(alertDialogSpec.parts[slot].props.forceMount.default).toBe("false");
    }
    expect(Object.keys(alertDialogSpec.props)).not.toContain("forceMount");
  });

  it("gives the content the alertdialog role and lists the states of the stateful parts", () => {
    expect(alertDialogSpec.parts.content.role).toBe("alertdialog");
    for (const slot of ["trigger", "overlay", "content"] as const) {
      expect(alertDialogSpec.parts[slot].dataStates).toEqual(["open", "closed"]);
    }
  });

  it("binds the same keys as the dialog, without a modal condition", () => {
    expect(
      alertDialogSpec.keyboard.map((binding) => [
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

  it("has no modal prop and does not close on a press outside by default", () => {
    expect(Object.keys(alertDialogSpec.props)).not.toContain("modal");
    expect(alertDialogSpec.props.closeOnInteractOutside.default).toBe("false");
    expect(alertDialogSpec.props.closeOnEscape.default).toBe("true");
    expect(alertDialogSpec.props.defaultOpen.default).toBe("false");
    expect(alertDialogSpec.props.open.controlled).toBe(true);
  });
});

describe("alertDialogContentAttrs", () => {
  it("emits the content anatomy attrs", () => {
    expect(alertDialogContentAttrs()).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "content",
    });
  });
});

describe("alertDialogActionAttrs and alertDialogCancelAttrs", () => {
  it("emit the anatomy attrs of their part and nothing else by default", () => {
    expect(alertDialogActionAttrs()).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "action",
    });
    expect(alertDialogCancelAttrs()).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "cancel",
    });
  });

  it("write data-variant and data-size when given", () => {
    expect(alertDialogActionAttrs({ variant: "destructive", size: "lg" })).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "action",
      "data-variant": "destructive",
      "data-size": "lg",
    });
    expect(alertDialogCancelAttrs({ variant: "ghost", size: "sm" })).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "cancel",
      "data-variant": "ghost",
      "data-size": "sm",
    });
  });

  it("describe variant and size as props of the action and cancel parts, with the Button lists", () => {
    for (const slot of ["action", "cancel"] as const) {
      const { props } = alertDialogSpec.parts[slot];
      expect(Object.keys(props)).toEqual(["variant", "size"]);
      expect(props.size.default).toBe("md");
      expect(props.variant.type).toBe(buttonVariants.map((value) => `"${value}"`).join(" | "));
      expect(props.size.type).toBe(buttonSizes.map((value) => `"${value}"`).join(" | "));
    }
    expect(alertDialogSpec.parts.action.props.variant.default).toBe("default");
    expect(alertDialogSpec.parts.cancel.props.variant.default).toBe("outline");
    expect(Object.keys(alertDialogSpec.props)).not.toContain("variant");
  });
});
