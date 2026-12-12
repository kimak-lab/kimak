import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { paginationAnatomy } from "./pagination.anatomy.js";
import {
  paginationAttrs,
  paginationContentAttrs,
  paginationEllipsisAttrs,
  paginationItemAttrs,
  paginationLinkAriaAttrs,
  paginationLinkAttrs,
  paginationNextAttrs,
  paginationPreviousAttrs,
} from "./pagination.look.js";
import { paginationSpec } from "./pagination.spec.js";

describe("paginationSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(paginationSpec, paginationAnatomy);
  });

  it("is a look-only nav with a list of links and no keys", () => {
    expect(paginationSpec.kind).toBe("look");
    expect(paginationSpec.keyboard).toEqual([]);
    expect(paginationSpec.parts.root.tag).toBe("nav");
    expect(paginationSpec.parts.content.tag).toBe("ul");
    expect(paginationSpec.parts.item.tag).toBe("li");
    for (const slot of ["link", "previous", "next"] as const) {
      expect(paginationSpec.parts[slot].tag).toBe("a");
      expect(paginationSpec.parts[slot].props.disabled.type).toBe("boolean");
    }
  });

  it("lists the state and ARIA attributes of the links", () => {
    expect(paginationSpec.parts.link.dataAttrs).toEqual(["data-active", "data-disabled"]);
    expect(paginationSpec.parts.link.ariaAttrs).toEqual(["aria-current", "aria-disabled"]);
    expect(paginationSpec.parts.previous.dataAttrs).toEqual(["data-disabled"]);
    expect(paginationSpec.parts.next.ariaAttrs).toEqual(["aria-disabled"]);
    expect(paginationSpec.parts.ellipsis.ariaAttrs).toEqual(["aria-hidden"]);
  });
});

describe("pagination attrs", () => {
  it.each([
    ["root", paginationAttrs],
    ["content", paginationContentAttrs],
    ["item", paginationItemAttrs],
    ["ellipsis", paginationEllipsisAttrs],
  ] as const)("writes the %s anatomy", (slot, attrs) => {
    expect(attrs()).toEqual({ "data-scope": "pagination", "data-slot": slot });
  });

  it("writes data-active and data-disabled on a link only while set", () => {
    expect(paginationLinkAttrs()).toEqual({ "data-scope": "pagination", "data-slot": "link" });
    expect(paginationLinkAttrs({ active: true, disabled: true })).toEqual({
      "data-scope": "pagination",
      "data-slot": "link",
      "data-active": "",
      "data-disabled": "",
    });
  });

  it("writes data-disabled on previous and next only while disabled", () => {
    expect(paginationPreviousAttrs()).toEqual({
      "data-scope": "pagination",
      "data-slot": "previous",
    });
    expect(paginationNextAttrs({ disabled: true })).toEqual({
      "data-scope": "pagination",
      "data-slot": "next",
      "data-disabled": "",
    });
  });
});

describe("paginationLinkAriaAttrs", () => {
  it("writes nothing for a plain link", () => {
    expect(paginationLinkAriaAttrs()).toEqual({});
    expect(paginationLinkAriaAttrs({ active: false, disabled: undefined })).toEqual({});
  });

  it('marks the current page with aria-current="page"', () => {
    expect(paginationLinkAriaAttrs({ active: true })).toEqual({ "aria-current": "page" });
  });

  it("keeps a disabled link announced as an unavailable link", () => {
    expect(paginationLinkAriaAttrs({ disabled: true })).toEqual({
      role: "link",
      "aria-disabled": "true",
    });
  });
});
