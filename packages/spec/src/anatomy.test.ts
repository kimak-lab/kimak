import { describe, expect, it } from "vitest";
import { createAnatomy } from "./anatomy.js";

describe("createAnatomy", () => {
  const anatomy = createAnatomy("demo-widget", ["root", "item"] as const);

  it("keeps the name and the parts in order", () => {
    expect(anatomy.name).toBe("demo-widget");
    expect(anatomy.parts).toEqual(["root", "item"]);
  });

  it("gives every part its slot, attrs, and selector", () => {
    expect(anatomy.item.slot).toBe("item");
    expect(anatomy.item.attrs()).toEqual({
      "data-scope": "demo-widget",
      "data-slot": "item",
    });
    expect(anatomy.root.selector).toBe('[data-scope="demo-widget"][data-slot="root"]');
  });

  it("returns a fresh attrs object on every call", () => {
    expect(anatomy.root.attrs()).not.toBe(anatomy.root.attrs());
  });
});
