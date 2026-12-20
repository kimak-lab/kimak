import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { avatarAnatomy } from "./avatar.anatomy.js";
import { avatarAttrs, avatarSizes } from "./avatar.look.js";
import { avatarStatuses } from "./avatar.parts.js";
import { avatarSpec } from "./avatar.spec.js";

describe("avatarSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(avatarSpec, avatarAnatomy);
  });

  it("is a machine with a root, an image, and a fallback, all owned by the machine", () => {
    expect(avatarSpec.kind).toBe("machine");
    expect(avatarAnatomy.parts).toEqual(["root", "image", "fallback"]);
    expect(avatarAnatomy.image.selector).toBe('[data-scope="avatar"][data-slot="image"]');
    expect(Object.values(avatarSpec.parts).filter((part) => "owner" in part)).toEqual([]);
    expect(avatarSpec.parts.root.tag).toBe("span");
    expect(avatarSpec.parts.image.tag).toBe("img");
    expect(avatarSpec.parts.fallback.tag).toBe("span");
  });

  it("writes the status as data-state on every part", () => {
    expect(avatarStatuses).toEqual(["idle", "loading", "loaded", "error"]);
    for (const part of Object.values(avatarSpec.parts)) {
      expect(part.dataAttrs).toEqual(["data-state"]);
      expect(part.dataStates).toBe(avatarStatuses);
    }
  });

  it("takes id and ids, and reports the status through onStatusChange", () => {
    expect(Object.keys(avatarSpec.props)).toEqual(["id", "ids"]);
    expect(Object.keys(avatarSpec.events)).toEqual(["onStatusChange"]);
  });

  it("gives the image a required alt and the fallback a delay of 0 by default", () => {
    expect(Object.keys(avatarSpec.parts.image.props)).toEqual(["src", "alt"]);
    expect(avatarSpec.parts.image.props.alt.required).toBe(true);
    expect(Object.keys(avatarSpec.parts.fallback.props)).toEqual(["delayMs"]);
    expect(avatarSpec.parts.fallback.props.delayMs.default).toBe("0");
  });

  it("has no keyboard rows", () => {
    expect(avatarSpec.keyboard).toEqual([]);
  });

  it("declares size as look vocabulary, not a machine prop", () => {
    expect(avatarSpec.look.size.values).toBe(avatarSizes);
    expect(avatarSizes).toEqual(["sm", "md", "lg"]);
    expect(avatarSpec.look.size.default).toBe("md");
    expect(Object.keys(avatarSpec.props)).not.toContain("size");
  });

  it("explains alt, the fallback, and decoration in the ARIA notes", () => {
    const notes = avatarSpec.aria.join(" ");
    expect(notes).toMatch(/alt/);
    expect(notes).toMatch(/fallback/);
    expect(notes).toMatch(/decorat/);
  });
});

describe("avatarAttrs", () => {
  it("emits the root anatomy and the size", () => {
    expect(avatarAttrs({ size: "lg" })).toEqual({
      "data-scope": "avatar",
      "data-slot": "root",
      "data-size": "lg",
    });
  });

  it("omits the size attribute when the prop is omitted", () => {
    expect(avatarAttrs()).toEqual({ "data-scope": "avatar", "data-slot": "root" });
  });
});
