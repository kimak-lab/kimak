import { describe, expect, expectTypeOf, it } from "vitest";
import { createAnatomy } from "./anatomy.js";
import { createPartAttrs } from "./look.js";
import type { LookContract } from "./types.js";

const anatomy = createAnatomy("demo", ["root", "item"] as const);

const look = {
  tone: {
    attr: "data-tone",
    slot: "root",
    values: ["neutral", "loud"],
    default: "neutral",
    description: "Tone.",
  },
  density: {
    attr: "data-density",
    slot: "root",
    values: ["compact", "comfortable"],
    default: "comfortable",
    reflectDefault: true,
    description: "Density.",
  },
  align: {
    attr: "data-align",
    slot: "item",
    values: ["start", "end"],
    description: "Alignment.",
  },
} as const satisfies Record<string, LookContract<"root" | "item">>;

describe("createPartAttrs", () => {
  const rootAttrs = createPartAttrs(anatomy.root, look);
  const itemAttrs = createPartAttrs(anatomy.item, look);

  it("returns only the anatomy attrs without a look record", () => {
    const plain = createPartAttrs(anatomy.item);
    expect(plain()).toEqual({ "data-scope": "demo", "data-slot": "item" });
  });

  it("writes a look attribute only when its value is set", () => {
    expect(rootAttrs({ tone: "loud" })).toEqual({
      "data-scope": "demo",
      "data-slot": "root",
      "data-tone": "loud",
      "data-density": "comfortable",
    });
    expect(rootAttrs({ tone: undefined })).not.toHaveProperty("data-tone");
  });

  it("reflects the default of entries with reflectDefault", () => {
    expect(rootAttrs()).toEqual({
      "data-scope": "demo",
      "data-slot": "root",
      "data-density": "comfortable",
    });
    expect(rootAttrs({ density: "compact" })["data-density"]).toBe("compact");
  });

  it("ignores look entries that target other parts", () => {
    expect(itemAttrs({ align: "end" })).toEqual({
      "data-scope": "demo",
      "data-slot": "item",
      "data-align": "end",
    });
    expect(itemAttrs()).toEqual({ "data-scope": "demo", "data-slot": "item" });
  });

  it("types the input from the look values", () => {
    expectTypeOf<NonNullable<Parameters<typeof rootAttrs>[0]>>().toEqualTypeOf<{
      tone?: "neutral" | "loud" | undefined;
      density?: "compact" | "comfortable" | undefined;
    }>();
    expectTypeOf(rootAttrs()["data-density"]).toEqualTypeOf<"compact" | "comfortable">();
    expectTypeOf(rootAttrs()["data-tone"]).toEqualTypeOf<"neutral" | "loud" | undefined>();
    // @ts-expect-error: not one of the tone values
    rootAttrs({ tone: "quiet" });
    // @ts-expect-error: `align` targets the item part
    rootAttrs({ align: "end" });
  });
});
