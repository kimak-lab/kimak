import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { alertAnatomy } from "./alert.anatomy.js";
import {
  alertAttrs,
  alertDescriptionAttrs,
  alertIconAttrs,
  alertTitleAttrs,
  alertVariants,
} from "./alert.look.js";
import { alertSpec } from "./alert.spec.js";
import { alertRoles } from "./alert.types.js";

describe("alertSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(alertSpec, alertAnatomy);
  });

  it("is a look-only callout with no keys", () => {
    expect(alertSpec.kind).toBe("look");
    expect(alertAnatomy.parts).toEqual(["root", "icon", "title", "description"]);
    expect(alertSpec.parts.root.tag).toBe("div");
    expect(alertSpec.keyboard).toEqual([]);
  });

  it("has no role by default and offers the two live-region roles", () => {
    expect(alertSpec.parts.root).not.toHaveProperty("role");
    expect(alertSpec.props.role).not.toHaveProperty("default");
    expect(alertSpec.props.role.type).toBe(alertRoles.map((role) => `"${role}"`).join(" | "));
  });

  it("hides the icon from assistive technology", () => {
    expect(alertSpec.parts.icon.ariaAttrs).toEqual(["aria-hidden"]);
  });

  it("defaults to the default variant", () => {
    expect(alertSpec.look.variant.default).toBe("default");
  });
});

describe("alert attrs", () => {
  it("writes only the anatomy when variant is omitted", () => {
    expect(alertAttrs()).toEqual({ "data-scope": "alert", "data-slot": "root" });
  });

  it.each(alertVariants)("writes the %s variant as data-variant", (variant) => {
    expect(alertAttrs({ variant })).toEqual({
      "data-scope": "alert",
      "data-slot": "root",
      "data-variant": variant,
    });
  });

  it.each([
    ["icon", alertIconAttrs],
    ["title", alertTitleAttrs],
    ["description", alertDescriptionAttrs],
  ] as const)("writes the %s anatomy", (slot, attrs) => {
    expect(attrs()).toEqual({ "data-scope": "alert", "data-slot": slot });
  });
});
