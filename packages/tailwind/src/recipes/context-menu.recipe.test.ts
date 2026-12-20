import { contextMenuAnatomy, dropdownMenuAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import type { CssInJs } from "../types";
import { contextMenuRecipe } from "./context-menu.recipe";
import { DROPDOWN_MENU_MOTION_QUERY, dropdownMenuRecipe } from "./dropdown-menu.recipe";

const css = contextMenuRecipe();
const selectors = collectSelectors(css);
const trigger = contextMenuAnatomy.trigger.selector;
const content = contextMenuAnatomy.content.selector;
const subContent = contextMenuAnatomy["sub-content"].selector;
const motion = DROPDOWN_MENU_MOTION_QUERY;

/** The Dropdown Menu recipe under the context menu scope, without the rules of its arrow. */
function dropdownRulesUnderContextMenu(): CssInJs {
  const scoped = JSON.stringify(dropdownMenuRecipe())
    .replaceAll('[data-scope=\\"dropdown-menu\\"]', '[data-scope=\\"context-menu\\"]')
    .replaceAll("kimak-dropdown-menu-", "kimak-context-menu-");
  const rules = JSON.parse(scoped) as CssInJs;
  for (const key of Object.keys(rules)) {
    if (key.includes('[data-slot="arrow"]')) delete rules[key];
  }
  return rules;
}

describe("contextMenuRecipe", () => {
  it("only selects inside the context menu scope", () => {
    expect(unscopedSelectors(css, "context-menu")).toEqual([]);
  });

  it("does not select the scope of the dropdown menu whose look it shares", () => {
    expect(JSON.stringify(css)).not.toContain("dropdown-menu");
    expect(JSON.stringify(css)).not.toContain('data-scope="popover"');
  });

  it("styles every part but the groups and the submenu root, which render no look of their own", () => {
    const styled = contextMenuAnatomy.parts.filter(
      (part) => !["group", "radio-group", "sub"].includes(part),
    );
    // The trigger is the consumer's area: it has a rule of its own, and nothing else.
    for (const part of styled) {
      const selector = contextMenuAnatomy[part].selector;
      expect(
        selectors.some((entry) => entry.includes(selector)),
        part,
      ).toBe(true);
    }
  });

  it("has the rules of the Dropdown Menu under the new scope, and the same declarations", () => {
    const expected = dropdownRulesUnderContextMenu();
    const actual: CssInJs = { ...css };
    delete actual[trigger];
    // The motion block has four more rules: the origin of the root menu.
    const block = { ...(actual[motion] as CssInJs) };
    for (const key of Object.keys(block)) {
      if (key.endsWith(":dir(rtl)") || /\[data-side="(top|bottom)"\]$/.test(key)) {
        if (!(key in (expected[motion] as CssInJs))) delete block[key];
      }
    }
    actual[motion] = block;
    expect(actual).toEqual(expected);
  });

  it("has no arrow rules", () => {
    expect(selectors.filter((entry) => entry.includes("arrow"))).toEqual([]);
    expect(JSON.stringify(css)).not.toContain("--kimak-arrow");
    expect(dropdownMenuAnatomy.parts).toContain("arrow");
  });

  describe("the area", () => {
    it("has one rule, for the callout of a touch screen, and nothing that styles the consumer's area", () => {
      expect(findRule(css, trigger)).toEqual({ "-webkit-touch-callout": "none" });
      expect(selectors.filter((entry) => entry.includes(trigger))).toEqual([trigger]);
    });
  });

  describe("motion", () => {
    it("has its own keyframes and offset variable, so it works when included alone", () => {
      expect(collectKeyframes(css)).toEqual(["kimak-context-menu-in", "kimak-context-menu-out"]);
      const open = findRule(
        css,
        `${content}[data-state="open"], ${subContent}[data-state="open"]`,
        motion,
      );
      expect(open?.animation).toMatch(/^kimak-context-menu-in /);
      expect(JSON.stringify(css)).toContain("--kimak-context-menu-enter");
    });

    it("scales the menu in from the corner on the pointer: top start, or bottom start when flipped", () => {
      expect(findRule(css, `${content}[data-side="bottom"]`, motion)).toEqual({
        transformOrigin: "top left",
      });
      expect(findRule(css, `${content}[data-side="bottom"]:dir(rtl)`, motion)).toEqual({
        transformOrigin: "top right",
      });
      expect(findRule(css, `${content}[data-side="top"]`, motion)).toEqual({
        transformOrigin: "bottom left",
      });
      expect(findRule(css, `${content}[data-side="top"]:dir(rtl)`, motion)).toEqual({
        transformOrigin: "bottom right",
      });
    });

    it("keeps the origin of the Dropdown Menu for a submenu, from its sub trigger", () => {
      expect(
        findRule(css, `${content}[data-side="right"], ${subContent}[data-side="right"]`, motion),
      ).toMatchObject({ transformOrigin: "left" });
    });

    it("puts the origin of the root menu after the rules per side, so it wins at equal specificity", () => {
      const keys = Object.keys(css[motion] as CssInJs);
      const perSide = keys.indexOf(
        `${content}[data-side="bottom"], ${subContent}[data-side="bottom"]`,
      );
      expect(perSide).toBeGreaterThan(-1);
      expect(keys.indexOf(`${content}[data-side="bottom"]`)).toBeGreaterThan(perSide);
    });
  });
});
