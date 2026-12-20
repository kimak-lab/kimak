import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { toastAnatomy } from "./toast.anatomy.js";
import { toastSpec } from "./toast.spec.js";
import { toastPlacements, toastTypes } from "./toast.types.js";

describe("toastSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(toastSpec, toastAnatomy);
  });

  it("names the viewport and the parts of one toast", () => {
    expect(toastAnatomy.parts).toEqual([
      "viewport",
      "root",
      "title",
      "description",
      "action",
      "close",
    ]);
    expect(toastAnatomy.root.selector).toBe('[data-scope="toast"][data-slot="root"]');
    expect(Object.values(toastSpec.parts).filter((part) => "owner" in part)).toEqual([]);
    expect(toastSpec.host).toBe("viewport");
  });

  it("gives the viewport the region role and leaves the root role to the toast type", () => {
    expect(toastSpec.parts.viewport.role).toBe("region");
    expect("role" in toastSpec.parts.root).toBe(false);
    expect(toastSpec.parts.root.ariaAttrs).toEqual(["aria-live", "aria-atomic"]);
  });

  it("makes the root a presence part with open and closed states", () => {
    expect(toastSpec.presence.parts).toEqual(["root"]);
    expect(toastSpec.parts.root.dataStates).toEqual(["open", "closed"]);
    expect(toastSpec.parts.root.dataAttrs).toEqual([
      "data-state",
      "data-type",
      "data-placement",
      "data-dismissible",
    ]);
  });

  it("documents the toaster options as root props with their defaults", () => {
    expect(Object.keys(toastSpec.props)).toEqual([
      "dir",
      "placement",
      "duration",
      "max",
      "label",
      "closeLabel",
      "hotkey",
      "pauseOnInteraction",
      "pauseOnPageIdle",
    ]);
    expect(toastSpec.props.placement.default).toBe("bottom-end");
    expect(toastSpec.props.duration.default).toBe("5000");
    expect(toastSpec.props.max.default).toBe("3");
    expect(toastSpec.props.label.default).toBe("Notifications");
    expect(toastSpec.props.closeLabel.default).toBe("Close");
    expect(toastSpec.props.hotkey.default).toBe('["F8"]');
    expect(toastSpec.props.pauseOnInteraction.default).toBe("true");
    expect(toastSpec.props.pauseOnPageIdle.default).toBe("true");
    expect(toastSpec.events).toEqual({});
  });

  it("gives the direction no default, so the region follows the document", () => {
    expect("default" in toastSpec.props.dir).toBe(false);
    expect(toastSpec.props.dir.description).toContain("follows the direction of the document");
  });

  it("documents the options of one toast as the props of the root part", () => {
    expect(Object.keys(toastSpec.parts.root.props)).toEqual([
      "id",
      "title",
      "description",
      "type",
      "duration",
      "dismissible",
      "action",
      "onDismiss",
      "onAutoClose",
      "meta",
    ]);
    expect(toastSpec.parts.root.props.dismissible.default).toBe("true");
    expect(toastSpec.parts.viewport.props.toaster.required).toBe(true);
  });

  it("lists every toast type and placement", () => {
    expect(toastTypes).toEqual(["default", "success", "error", "warning", "info", "loading"]);
    expect(toastPlacements).toEqual([
      "top-start",
      "top",
      "top-end",
      "bottom-start",
      "bottom",
      "bottom-end",
    ]);
    for (const type of toastTypes) {
      expect(toastSpec.parts.root.props.type.type).toContain(`"${type}"`);
    }
  });

  it("lists the keyboard table as data", () => {
    expect(
      toastSpec.keyboard.map((binding) => [
        binding.key,
        binding.slot,
        "shift" in binding ? binding.shift : false,
      ]),
    ).toEqual([
      ["F8", "viewport", false],
      ["F8", "viewport", false],
      ["Tab", "root", false],
      ["Shift + Tab", "root", true],
      ["Escape", "root", false],
      ["Escape", "viewport", false],
      ["Enter", "action", false],
      ["Space", "action", false],
      ["Enter", "close", false],
      ["Space", "close", false],
    ]);
  });

  it("writes the shortcut rows with the F8 key code", () => {
    const shortcut = toastSpec.keyboard.filter((binding) => binding.key === "F8");
    expect(shortcut.map((binding) => binding.code)).toEqual(["F8", "F8"]);
  });
});
