import { dropdownMenuAnatomy, dropdownMenuItemVariants, popoverAnatomy } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { tokens } from "../theme";
import { dropdownMenuRecipe } from "./dropdown-menu.recipe";
import { popoverRecipe, popoverSurfaceLook } from "./popover.recipe";

const css = dropdownMenuRecipe();
const selectors = collectSelectors(css);
const positioner = dropdownMenuAnatomy.positioner.selector;
const subPositioner = dropdownMenuAnatomy["sub-positioner"].selector;
const content = dropdownMenuAnatomy.content.selector;
const subContent = dropdownMenuAnatomy["sub-content"].selector;
const arrow = dropdownMenuAnatomy.arrow.selector;
const item = dropdownMenuAnatomy.item.selector;
const checkboxItem = dropdownMenuAnatomy["checkbox-item"].selector;
const radioItem = dropdownMenuAnatomy["radio-item"].selector;
const subTrigger = dropdownMenuAnatomy["sub-trigger"].selector;
const indicator = dropdownMenuAnatomy["item-indicator"].selector;
const label = dropdownMenuAnatomy.label.selector;
const separator = dropdownMenuAnatomy.separator.selector;
const shortcut = dropdownMenuAnatomy.shortcut.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";
const sides = ["top", "right", "bottom", "left"] as const;

const rows = [item, checkboxItem, radioItem, subTrigger];
const each = (list: string[], suffix = "") => list.map((value) => `${value}${suffix}`).join(", ");
const menus = each([content, subContent]);
const positioners = each([positioner, subPositioner]);

describe("dropdownMenuRecipe", () => {
  it("only selects inside the dropdown menu scope", () => {
    expect(unscopedSelectors(css, "dropdown-menu")).toEqual([]);
  });

  it("does not select the scope of the popover whose look it shares", () => {
    expect(JSON.stringify(css)).not.toContain('data-scope="popover"');
    expect(selectors).not.toContain(popoverAnatomy.content.selector);
  });

  it("styles every part but the trigger and the roots without an element", () => {
    const styled = dropdownMenuAnatomy.parts.filter(
      (part) => !["trigger", "group", "radio-group", "sub"].includes(part),
    );
    for (const part of styled) {
      const selector = dropdownMenuAnatomy[part].selector;
      expect(
        selectors.some((entry) => entry.includes(selector)),
        part,
      ).toBe(true);
    }
    expect(selectors).not.toContain(dropdownMenuAnatomy.trigger.selector);
  });

  it("stacks the positioners at the level of dialogs and popovers, so later layers stack on top", () => {
    const level = findRule(popoverRecipe(), popoverAnatomy.positioner.selector)?.zIndex;
    expect(level).toBe("50");
    expect(findRule(css, positioners)).toEqual({ zIndex: level });
  });

  describe("surface", () => {
    it("gives the menu and the submenu the surface of a popover with a small padding", () => {
      expect(findRule(css, menus)).toMatchObject({
        ...popoverSurfaceLook(),
        padding: "0.25rem",
        backgroundColor: tokens.popover,
        color: tokens.popoverForeground,
        borderColor: tokens.border,
        borderRadius: tokens.radiusMd,
        minWidth: "8rem",
      });
    });

    it("caps the height at the space the positioner measured and scrolls vertically", () => {
      expect(findRule(css, menus)).toMatchObject({
        maxHeight: "var(--kimak-available-height, none)",
        overflowY: "auto",
        overflowX: "hidden",
      });
    });

    it("places the arrow against the positioner on every side, from the measured variables", () => {
      expect(findRule(css, arrow)).toMatchObject({
        position: "absolute",
        backgroundColor: tokens.popover,
      });
      for (const side of sides) {
        expect(findRule(css, `${arrow}[data-side="${side}"]`)).toBeDefined();
      }
      expect(findRule(css, `${arrow}[data-side="bottom"]`)).toMatchObject({
        left: "var(--kimak-arrow-x)",
      });
      expect(findRule(css, `${arrow}[data-side="right"]`)).toMatchObject({
        top: "var(--kimak-arrow-y)",
      });
    });
  });

  describe("rows", () => {
    it("lays an item, a checkbox item, a radio item, and a sub trigger out as a row", () => {
      expect(findRule(css, each(rows))).toMatchObject({
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.375rem 0.5rem",
        borderRadius: tokens.radiusSm,
        userSelect: "none",
        cursor: "default",
        outline: "none",
      });
    });

    it("uses the highlight as the focus indication, in the accent colors", () => {
      expect(findRule(css, each(rows, "[data-highlighted]"))).toEqual({
        backgroundColor: tokens.accent,
        color: tokens.accentForeground,
      });
      expect(selectors.some((entry) => entry.includes(":focus-visible"))).toBe(false);
    });

    it("dims a disabled row and lets the pointer through", () => {
      expect(findRule(css, each(rows, "[data-disabled]"))).toEqual({
        pointerEvents: "none",
        opacity: "0.5",
      });
    });

    it("sizes and mutes icons, and keeps them from taking the pointer", () => {
      expect(findRule(css, each(rows, " svg"))).toEqual({
        pointerEvents: "none",
        flexShrink: "0",
        width: "1rem",
        height: "1rem",
        color: tokens.mutedForeground,
      });
    });

    it("indents an inset item, label, and sub trigger like the items that have an indicator", () => {
      const column = findRule(css, each([checkboxItem, radioItem]));
      expect(column).toEqual({ paddingInlineStart: "2rem" });
      expect(findRule(css, each([item, subTrigger, label], "[data-inset]"))).toEqual(column);
    });
  });

  describe("destructive items", () => {
    const destructive = `${item}[data-variant="destructive"]`;

    it("lists the variants the recipe knows", () => {
      expect(dropdownMenuItemVariants).toEqual(["default", "destructive"]);
      expect(selectors.filter((entry) => entry.includes("data-variant"))).toHaveLength(4);
    });

    it("uses the destructive color, icons included", () => {
      expect(findRule(css, destructive)).toEqual({ color: tokens.destructive });
      expect(findRule(css, `${destructive} svg`)).toEqual({ color: tokens.destructive });
    });

    it("keeps the destructive color while highlighted, with a tint instead of the accent", () => {
      const highlighted = findRule(css, `${destructive}[data-highlighted]`);
      expect(highlighted).toMatchObject({ color: tokens.destructive });
      expect(highlighted?.backgroundColor).toContain(tokens.destructive);
      expect(highlighted?.backgroundColor).toContain("10%");
      expect(findRule(css, `.dark ${destructive}[data-highlighted]`)?.backgroundColor).toContain(
        "20%",
      );
    });
  });

  describe("indicators", () => {
    it("reserves the indicator column and places the indicator in it, at the start", () => {
      expect(findRule(css, indicator)).toMatchObject({
        position: "absolute",
        insetInlineStart: "0.5rem",
        pointerEvents: "none",
      });
      expect(findRule(css, each(rows))).toMatchObject({ position: "relative" });
    });

    it("draws a check, a dash, and a dot while the indicator is empty", () => {
      expect(selectors).toEqual(
        expect.arrayContaining([
          `${checkboxItem} ${indicator}[data-state="checked"]:empty::after`,
          `${checkboxItem} ${indicator}[data-state="indeterminate"]:empty::after`,
          `${radioItem} ${indicator}[data-state="checked"]:empty::after`,
        ]),
      );
      expect(
        findRule(css, `${checkboxItem} ${indicator}[data-state="checked"]:empty::after`),
      ).toMatchObject({ borderWidth: "0 2px 2px 0", borderColor: "currentColor" });
      expect(
        findRule(css, `${checkboxItem} ${indicator}[data-state="indeterminate"]:empty::after`),
      ).toMatchObject({ height: "2px", backgroundColor: "currentColor" });
      expect(
        findRule(css, `${radioItem} ${indicator}[data-state="checked"]:empty::after`),
      ).toMatchObject({ borderRadius: "9999px", backgroundColor: "currentColor" });
    });

    it("keeps the color of the row for an icon that replaces the glyph", () => {
      expect(findRule(css, each([checkboxItem, radioItem], ` ${indicator} svg`))).toMatchObject({
        color: "inherit",
      });
    });
  });

  describe("label, separator, and shortcut", () => {
    it("makes the label small and medium weight", () => {
      expect(findRule(css, label)).toMatchObject({ fontSize: "0.875rem", fontWeight: "500" });
    });

    it("draws the separator as a hairline that reaches the edge of the surface", () => {
      expect(findRule(css, separator)).toMatchObject({
        height: "1px",
        backgroundColor: tokens.border,
        marginInline: "calc(0.25rem * -1)",
      });
    });

    it("pushes the shortcut to the end, small, muted, with wide letter spacing", () => {
      expect(findRule(css, shortcut)).toMatchObject({
        marginInlineStart: "auto",
        fontSize: "0.75rem",
        letterSpacing: "0.1em",
        color: tokens.mutedForeground,
      });
    });
  });

  describe("sub trigger", () => {
    it("stays in the accent color while its submenu is open", () => {
      expect(findRule(css, `${subTrigger}[data-state="open"]`)).toEqual({
        backgroundColor: tokens.accent,
        color: tokens.accentForeground,
      });
    });

    it("draws a chevron at the end, mirrored in right-to-left text", () => {
      expect(findRule(css, `${subTrigger}::after`)).toMatchObject({
        marginInlineStart: "auto",
        borderColor: "currentColor",
        transform: "rotate(45deg)",
      });
      expect(findRule(css, `${subTrigger}:dir(rtl)::after`)).toEqual({
        transform: "rotate(-45deg)",
      });
    });
  });

  describe("motion", () => {
    it("animates in on open and out on closed, only without a reduced-motion preference", () => {
      expect(collectKeyframes(css)).toEqual(["kimak-dropdown-menu-in", "kimak-dropdown-menu-out"]);
      const open = each([content, subContent], '[data-state="open"]');
      const closed = each([content, subContent], '[data-state="closed"]');
      expect(findRule(css, open, motion)?.animation).toMatch(/^kimak-dropdown-menu-in /);
      expect(findRule(css, closed, motion)?.animation).toMatch(
        /^kimak-dropdown-menu-out .* forwards$/,
      );
      expect(findRule(css, open)).toBeUndefined();
      expect(findRule(css, closed)).toBeUndefined();
    });

    it("exits to the same hidden frame it enters from", () => {
      const enter = css["@keyframes kimak-dropdown-menu-in"] as Record<string, unknown>;
      const exit = css["@keyframes kimak-dropdown-menu-out"] as Record<string, unknown>;
      expect(exit.to).toEqual(enter.from);
    });

    it.each(sides)(
      "offsets the motion toward the trigger on the %s side, from that edge",
      (side) => {
        expect(
          findRule(css, each([content, subContent], `[data-side="${side}"]`), motion),
        ).toMatchObject({
          "--kimak-dropdown-menu-enter": expect.any(String),
          transformOrigin: expect.any(String),
        });
      },
    );

    it("ignores the pointer while closing", () => {
      expect(
        findRule(
          css,
          each([positioner, subPositioner, content, subContent], '[data-state="closed"]'),
        ),
      ).toEqual({ pointerEvents: "none" });
    });
  });
});
