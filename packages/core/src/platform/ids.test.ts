import { describe, expect, it } from "vitest";
import { createId, createIds, createItemId } from "./ids.js";

describe("createIds", () => {
  it("gives the root the component id and every other part a derived id", () => {
    expect(createIds("terms", ["root", "indicator", "hiddenInput"])).toEqual({
      root: "terms",
      indicator: "terms:indicator",
      hiddenInput: "terms:hiddenInput",
    });
  });

  it("derives every id when the component has no root part", () => {
    expect(createIds("menu", ["trigger", "content"])).toEqual({
      trigger: "menu:trigger",
      content: "menu:content",
    });
  });
});

describe("createId", () => {
  it("returns a different id on every call, with the prefix", () => {
    const first = createId("toast");
    expect(first).toMatch(/^toast-.+/);
    expect(createId("toast")).not.toBe(first);
    expect(createId()).toMatch(/^kimak-.+/);
  });
});

describe("createItemId", () => {
  it("derives the id from the component id, the part, and the value", () => {
    expect(createItemId("settings", "trigger", "account")).toBe("settings:trigger:account");
    expect(createItemId("settings", "content", "tab-2")).toBe("settings:content:tab-2");
  });

  it("keeps white space out of the id, so id references stay one token", () => {
    const id = createItemId("settings", "trigger", "my account");
    expect(id).toBe("settings:trigger:my_20_account");
    expect(id).not.toMatch(/\s/);
  });

  it("gives different values different ids", () => {
    const values = ["a b", "a_20_b", "a_b", "a:b", "a.b", "", " ", "é", "😀"];
    const ids = values.map((value) => createItemId("x", "item", value));
    expect(new Set(ids).size).toBe(values.length);
  });
});
