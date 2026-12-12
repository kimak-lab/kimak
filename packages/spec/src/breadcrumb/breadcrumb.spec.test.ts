import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { breadcrumbAnatomy } from "./breadcrumb.anatomy.js";
import {
  breadcrumbAttrs,
  breadcrumbEllipsisAttrs,
  breadcrumbItemAttrs,
  breadcrumbLinkAttrs,
  breadcrumbListAttrs,
  breadcrumbPageAttrs,
  breadcrumbSeparatorAttrs,
} from "./breadcrumb.look.js";
import { breadcrumbSpec } from "./breadcrumb.spec.js";

describe("breadcrumbSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(breadcrumbSpec, breadcrumbAnatomy);
  });

  it("is a look-only nav with an ordered list and no keys", () => {
    expect(breadcrumbSpec.kind).toBe("look");
    expect(breadcrumbSpec.keyboard).toEqual([]);
    expect(breadcrumbSpec.parts.root.tag).toBe("nav");
    expect(breadcrumbSpec.parts.list.tag).toBe("ol");
    expect(breadcrumbSpec.parts.item.tag).toBe("li");
    expect(breadcrumbSpec.parts.link.tag).toBe("a");
  });

  it("marks the page as current and hides the separator and the ellipsis", () => {
    expect(breadcrumbSpec.parts.root.ariaAttrs).toEqual(["aria-label"]);
    expect(breadcrumbSpec.parts.page.ariaAttrs).toEqual(["aria-current"]);
    expect(breadcrumbSpec.parts.separator.role).toBe("presentation");
    expect(breadcrumbSpec.parts.separator.ariaAttrs).toEqual(["aria-hidden"]);
    expect(breadcrumbSpec.parts.ellipsis.ariaAttrs).toEqual(["aria-hidden"]);
  });
});

describe("breadcrumb attrs", () => {
  it.each([
    ["root", breadcrumbAttrs],
    ["list", breadcrumbListAttrs],
    ["item", breadcrumbItemAttrs],
    ["link", breadcrumbLinkAttrs],
    ["page", breadcrumbPageAttrs],
    ["separator", breadcrumbSeparatorAttrs],
    ["ellipsis", breadcrumbEllipsisAttrs],
  ] as const)("writes the %s anatomy", (slot, attrs) => {
    expect(attrs()).toEqual({ "data-scope": "breadcrumb", "data-slot": slot });
  });
});
