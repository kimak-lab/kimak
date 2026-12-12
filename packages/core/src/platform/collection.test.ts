import { describe, expect, it } from "vitest";
import { createCollection } from "./collection.js";

describe("createCollection", () => {
  it("filters items by label", () => {
    const collection = createCollection([
      { value: "a", label: "Alpha" },
      { value: "b", label: "Beta" },
    ]);
    expect(collection.search("be").map((item) => item.value)).toEqual(["b"]);
  });
});
