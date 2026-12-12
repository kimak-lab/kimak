import { tableAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { tableRecipe } from "./table.recipe";

const css = tableRecipe();
const selectors = collectSelectors(css);
const part = (slot: (typeof tableAnatomy.parts)[number]) => tableAnatomy[slot].selector;

describe("tableRecipe", () => {
  it("only selects inside the table scope", () => {
    expect(unscopedSelectors(css, "table")).toEqual([]);
  });

  it("scrolls the root horizontally and shows a ring when it takes focus", () => {
    expect(findRule(css, part("root"))).toMatchObject({ overflowX: "auto", width: "100%" });
    expect(findRule(css, `${part("root")}:focus-visible`)).toMatchObject({ outline: "none" });
  });

  it("styles every part", () => {
    for (const slot of ["table", "footer", "row", "head", "cell", "caption"] as const) {
      expect(selectors).toContain(part(slot));
    }
    expect(findRule(css, part("table"))).toMatchObject({
      width: "100%",
      captionSide: "bottom",
      borderCollapse: "collapse",
    });
  });

  it("draws a border under rows except the last body and footer rows", () => {
    expect(findRule(css, part("row"))).toHaveProperty("borderBlockEnd");
    expect(findRule(css, `${part("body")} ${part("row")}:last-child`)).toEqual({
      borderBlockEnd: "0",
    });
    expect(findRule(css, `${part("footer")} > ${part("row")}:last-child`)).toEqual({
      borderBlockEnd: "0",
    });
  });

  it("highlights a row on hover and while selected", () => {
    expect(selectors).toContain(`${part("row")}:hover`);
    expect(findRule(css, `${part("row")}[data-selected]`)).toEqual({
      backgroundColor: "var(--muted)",
    });
  });

  it("aligns header cells to the start of the line, for right-to-left text", () => {
    expect(findRule(css, part("head"))).toMatchObject({ textAlign: "start" });
  });

  it("tightens cells that hold a checkbox", () => {
    expect(selectors).toEqual(
      expect.arrayContaining([
        `${part("head")}:has([role="checkbox"])`,
        `${part("cell")}:has([role="checkbox"])`,
      ]),
    );
  });

  it("has no motion", () => {
    expect(collectKeyframes(css)).toEqual([]);
  });
});
