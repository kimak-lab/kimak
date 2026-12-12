import { tabsAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import { collectSelectors, findRule, unscopedSelectors } from "../testing/recipe-css";
import { tabsRecipe } from "./tabs.recipe";

const css = tabsRecipe();
const selectors = collectSelectors(css);
const root = tabsAnatomy.root.selector;
const list = tabsAnatomy.list.selector;
const trigger = tabsAnatomy.trigger.selector;
const content = tabsAnatomy.content.selector;

describe("tabsRecipe", () => {
  it("only selects inside the tabs scope", () => {
    expect(unscopedSelectors(css, "tabs")).toEqual([]);
  });

  it("styles every anatomy part", () => {
    expect(selectors).toEqual(expect.arrayContaining([root, list, trigger, content]));
  });

  it("lays the root out as a column, and as a row when vertical", () => {
    expect(findRule(css, root)).toMatchObject({ display: "flex", flexDirection: "column" });
    expect(findRule(css, `${root}[data-orientation="vertical"]`)).toEqual({
      flexDirection: "row",
    });
  });

  it("makes the list a muted bar, a column when vertical", () => {
    expect(findRule(css, list)).toMatchObject({
      display: "inline-flex",
      backgroundColor: "var(--muted)",
    });
    expect(findRule(css, `${list}[data-orientation="vertical"]`)).toMatchObject({
      flexDirection: "column",
    });
  });

  it("raises the active trigger onto a surface", () => {
    expect(findRule(css, `${trigger}[data-state="active"]`)).toMatchObject({
      backgroundColor: "var(--background)",
      color: "var(--foreground)",
      boxShadow: expect.any(String),
    });
  });

  it("dims disabled triggers and ignores the pointer on them", () => {
    expect(findRule(css, `${trigger}:disabled, ${trigger}[data-disabled]`)).toEqual({
      pointerEvents: "none",
      opacity: "0.5",
    });
  });

  it("lets the panel take the remaining space", () => {
    expect(findRule(css, content)).toMatchObject({ flex: "1 1 0%" });
  });

  it("uses logical properties for the trigger padding", () => {
    expect(findRule(css, trigger)).toHaveProperty("paddingInline");
    expect(findRule(css, trigger)).not.toHaveProperty("paddingLeft");
  });

  it("emits the focus rings of the triggers and the panel last", () => {
    expect(Object.keys(css).slice(-2)).toEqual([
      `${trigger}:focus-visible`,
      `${content}:focus-visible`,
    ]);
    expect(findRule(css, `${trigger}:focus-visible`)).toMatchObject({ outline: "none" });
    expect(findRule(css, `${content}:focus-visible`)).toMatchObject({ outline: "none" });
  });
});
