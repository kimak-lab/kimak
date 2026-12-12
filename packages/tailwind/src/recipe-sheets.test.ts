import { describe, expect, it } from "vitest";
import { spinKeyframes } from "./motion";
import { prepareRecipeSheets } from "./recipe-sheets";

const motion = "@media (prefers-reduced-motion: no-preference)";

describe("prepareRecipeSheets", () => {
  it("keeps one sheet per recipe, in order", () => {
    const sheets = prepareRecipeSheets([{ ".a": { color: "red" } }, { ".b": { color: "blue" } }]);
    expect(sheets.map((sheet) => Object.keys(sheet))).toEqual([[".a"], [".b"]]);
  });

  it("keeps identical keyframes in the first sheet only", () => {
    const sheets = prepareRecipeSheets([
      { ...spinKeyframes(), ".a": { color: "red" } },
      { ...spinKeyframes(), ".b": { color: "blue" } },
    ]);
    expect(sheets.map((sheet) => Object.keys(sheet))).toEqual([
      ["@keyframes kimak-spin", ".a"],
      [".b"],
    ]);
  });

  it("leaves each recipe's at-rule block after that recipe's base rules", () => {
    const sheets = prepareRecipeSheets([
      { ".a": { opacity: "0" }, [motion]: { ".a": { transition: "opacity 1s" } } },
      { ".b": { fontSize: "1rem" }, [motion]: { ".b": { transition: "color 1s" } } },
    ]);
    expect(Object.keys(sheets[0] ?? {})).toEqual([".a", motion]);
    expect(Object.keys(sheets[1] ?? {})).toEqual([".b", motion]);
    expect(sheets[1]?.[motion]).toEqual({ ".b": { transition: "color 1s" } });
  });

  it("throws when two recipes define the same keyframes differently", () => {
    expect(() =>
      prepareRecipeSheets([
        { "@keyframes x": { to: { opacity: "0" } } },
        { "@keyframes x": { to: { opacity: "1" } } },
      ]),
    ).toThrow('Two recipes define "@keyframes x" differently');
  });

  it("throws when two recipes style the same selector", () => {
    expect(() =>
      prepareRecipeSheets([{ ".a": { color: "red" } }, { ".a": { color: "blue" } }]),
    ).toThrow('Two recipes both style ".a"');
  });

  it("does not mutate the recipes' own objects", () => {
    const first = { ...spinKeyframes(), ".a": { color: "red" } };
    const second = { ...spinKeyframes(), ".b": { color: "blue" } };
    prepareRecipeSheets([first, second]);
    expect(Object.keys(second)).toEqual(["@keyframes kimak-spin", ".b"]);
  });
});
