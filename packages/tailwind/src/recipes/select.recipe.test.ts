import { selectAnatomy, selectSizes } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { mix, tokens } from "../theme";
import { dropdownMenuRecipe, menuPanelLook, menuRowLook } from "./dropdown-menu.recipe";
import { inputRecipe, textControlLook } from "./input.recipe";
import { nativeSelectRecipe } from "./native-select.recipe";
import { popoverRecipe } from "./popover.recipe";
import { selectRecipe } from "./select.recipe";

const css = selectRecipe();
const selectors = collectSelectors(css);
const trigger = selectAnatomy.trigger.selector;
const value = selectAnatomy.value.selector;
const icon = selectAnatomy.icon.selector;
const positioner = selectAnatomy.positioner.selector;
const content = selectAnatomy.content.selector;
const item = selectAnatomy.item.selector;
const indicator = selectAnatomy["item-indicator"].selector;
const label = selectAnatomy.label.selector;
const separator = selectAnatomy.separator.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";
const sides = ["top", "right", "bottom", "left"] as const;

/** The heights of the Input recipe's sizes of the same names, which Native Select also has. */
const inputHeights = { sm: "2rem", md: "2.25rem" } as const;

describe("selectRecipe", () => {
  it("only selects inside the select scope", () => {
    expect(unscopedSelectors(css, "select")).toEqual([]);
  });

  it("does not select the scope of the dropdown menu or the popover whose look it shares", () => {
    expect(JSON.stringify(css)).not.toContain('data-scope="dropdown-menu"');
    expect(JSON.stringify(css)).not.toContain('data-scope="popover"');
  });

  it("styles every part but the group, the item text, and the hidden input", () => {
    // The group has no look of its own, the text takes the row's, and the hidden input is hidden
    // by the styles the machine writes.
    const unstyled = ["group", "item-text", "hiddenInput"];
    for (const part of selectAnatomy.parts.filter((name) => !unstyled.includes(name))) {
      const selector = selectAnatomy[part].selector;
      expect(
        selectors.some((entry) => entry.includes(selector)),
        part,
      ).toBe(true);
    }
    for (const part of unstyled) {
      const selector = selectAnatomy[part as (typeof selectAnatomy.parts)[number]].selector;
      expect(selectors.some((entry) => entry === selector)).toBe(false);
    }
  });

  describe("trigger", () => {
    it("has the chrome of Input and a full-width row layout", () => {
      expect(findRule(css, trigger)).toMatchObject({
        ...textControlLook(),
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        textAlign: "start",
        cursor: "default",
      });
      expect(findRule(css, trigger)?.borderRadius).toBe(tokens.radiusMd);
    });

    it("has the same border as Input and Native Select", () => {
      const border = (rule: Record<string, unknown> | undefined) => ({
        borderWidth: rule?.borderWidth,
        borderStyle: rule?.borderStyle,
        borderColor: rule?.borderColor,
        borderRadius: rule?.borderRadius,
      });
      const triggerRule = findRule(css, trigger);
      expect(triggerRule?.borderColor).toBe(tokens.input);
      expect(border(triggerRule)).toEqual(
        border(findRule(inputRecipe(), '[data-scope="input"][data-slot="root"]')),
      );
      expect(border(triggerRule)).toEqual(
        border(findRule(nativeSelectRecipe(), '[data-scope="native-select"][data-slot="select"]')),
      );
    });

    it("has the height of the Input size, md by default", () => {
      expect(findRule(css, trigger)).toMatchObject({ height: inputHeights.md });
      const inputMd = findRule(inputRecipe(), '[data-scope="input"][data-slot="root"]');
      expect(inputMd?.height).toBe(inputHeights.md);
    });

    it.each(selectSizes)("sizes %s like the Input size of the same name", (size) => {
      const rule = findRule(css, `${trigger}[data-size="${size}"]`);
      expect(rule?.height).toBe(inputHeights[size]);
      const input = findRule(
        inputRecipe(),
        `[data-scope="input"][data-slot="root"][data-size="${size}"]`,
      );
      expect(rule).toEqual({ height: input?.height, padding: input?.padding });
      const native = findRule(
        nativeSelectRecipe(),
        `[data-scope="native-select"][data-slot="root"][data-size="${size}"] > [data-scope="native-select"][data-slot="select"]`,
      );
      expect(native?.height).toBe(rule?.height);
    });

    it("shows the focus ring, the invalid border, and the disabled look of Input", () => {
      const focus = findRule(css, `${trigger}:focus-visible`);
      expect(focus).toMatchObject({ outline: "none", borderColor: tokens.ring });
      expect(focus?.boxShadow).toContain("3px");
      expect(
        findRule(css, `${trigger}[aria-invalid="true"], ${trigger}[data-invalid]`),
      ).toMatchObject({ borderColor: tokens.destructive });
      expect(
        findRule(
          css,
          `${trigger}[aria-invalid="true"]:focus-visible, ${trigger}[data-invalid]:focus-visible`,
        ),
      ).toMatchObject({ borderColor: tokens.destructive });
      expect(findRule(css, `${trigger}:disabled, ${trigger}[data-disabled]`)).toMatchObject({
        pointerEvents: "none",
        cursor: "not-allowed",
        opacity: "0.5",
      });
      expect(findRule(css, `.dark ${trigger}`)).toMatchObject({
        backgroundColor: mix(tokens.input, 30),
      });
    });

    it("emits the focus rule after the size rules, so the ring wins", () => {
      const order = selectors.indexOf(`${trigger}:focus-visible`);
      for (const size of selectSizes) {
        expect(order).toBeGreaterThan(selectors.indexOf(`${trigger}[data-size="${size}"]`));
      }
    });

    it("leaves out the pseudo-elements of a text box, which a button does not have", () => {
      expect(selectors.some((entry) => entry.includes("::placeholder"))).toBe(false);
      expect(selectors.some((entry) => entry.includes("::selection"))).toBe(false);
    });

    it("mutes the text while it shows the placeholder", () => {
      expect(findRule(css, `${trigger}[data-placeholder], ${value}[data-placeholder]`)).toEqual({
        color: tokens.mutedForeground,
      });
    });
  });

  describe("value and icon", () => {
    it("keeps the value on one line, cut with an ellipsis, taking the room the chevron leaves", () => {
      expect(findRule(css, value)).toMatchObject({
        flex: "1 1 auto",
        minWidth: "0",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      });
    });

    it("sets the icon slot at the end of the row, muted, out of the pointer's way", () => {
      expect(findRule(css, icon)).toMatchObject({
        flexShrink: "0",
        color: tokens.mutedForeground,
        pointerEvents: "none",
        width: "1rem",
        height: "1rem",
      });
    });

    it("draws a chevron only while the icon slot is empty", () => {
      expect(selectors).toContain(`${icon}:empty::before`);
      expect(findRule(css, `${icon}:empty::before`)).toMatchObject({
        content: '""',
        borderColor: "currentColor",
        transform: "rotate(45deg)",
      });
      // An icon put there is sized instead.
      expect(findRule(css, `${icon} > svg`)).toEqual({ width: "1rem", height: "1rem" });
    });
  });

  describe("list", () => {
    it("stacks the positioner at the level of dialogs and popovers", () => {
      const level = findRule(popoverRecipe(), popoverPositioner)?.zIndex;
      expect(level).toBe("50");
      expect(findRule(css, positioner)).toEqual({ zIndex: level });
    });

    it("gives the list the surface of the dropdown menu", () => {
      expect(findRule(css, content)).toMatchObject({
        ...menuPanelLook(),
        minWidth: "var(--kimak-anchor-width)",
      });
      const menus = findRule(
        dropdownMenuRecipe(),
        '[data-scope="dropdown-menu"][data-slot="content"], [data-scope="dropdown-menu"][data-slot="sub-content"]',
      );
      expect(menus).toEqual(menuPanelLook());
      expect(findRule(css, content)).toMatchObject({
        backgroundColor: tokens.popover,
        color: tokens.popoverForeground,
        borderColor: tokens.border,
        padding: "0.25rem",
      });
    });

    it("makes the list at least as wide as the trigger", () => {
      expect(findRule(css, content)?.minWidth).toBe("var(--kimak-anchor-width)");
    });

    it("caps the height at the space the positioner measured and scrolls vertically", () => {
      expect(findRule(css, content)).toMatchObject({
        maxHeight: "var(--kimak-available-height, none)",
        overflowY: "auto",
        overflowX: "hidden",
      });
    });

    it("keeps a closing list and its positioner from taking the pointer", () => {
      expect(
        findRule(css, `${positioner}[data-state="closed"], ${content}[data-state="closed"]`),
      ).toEqual({ pointerEvents: "none" });
    });
  });

  describe("rows", () => {
    it("lays an item out as a row of the dropdown menu, with room at the end for the check", () => {
      expect(findRule(css, item)).toMatchObject({
        ...menuRowLook(),
        paddingInlineEnd: "2rem",
      });
      expect(findRule(css, item)).toMatchObject({
        display: "flex",
        padding: "0.375rem 0.5rem",
        borderRadius: tokens.radiusSm,
        userSelect: "none",
        cursor: "default",
        outline: "none",
      });
    });

    it("uses the highlight as the focus indication, in the accent colors", () => {
      expect(findRule(css, `${item}[data-highlighted]`)).toEqual({
        backgroundColor: tokens.accent,
        color: tokens.accentForeground,
      });
      expect(
        selectors.some((entry) => entry.includes(":focus-visible") && entry.includes(item)),
      ).toBe(false);
    });

    it("dims a disabled item and lets the pointer through", () => {
      expect(findRule(css, `${item}[data-disabled]`)).toEqual({
        pointerEvents: "none",
        opacity: "0.5",
      });
    });

    it("sizes and mutes icons in a row", () => {
      expect(findRule(css, `${item} svg`)).toMatchObject({
        width: "1rem",
        height: "1rem",
        color: tokens.mutedForeground,
      });
    });
  });

  describe("indicator", () => {
    it("places the indicator in the room at the end of the row", () => {
      expect(findRule(css, indicator)).toMatchObject({
        position: "absolute",
        insetInlineEnd: "0.5rem",
        pointerEvents: "none",
      });
      expect(findRule(css, indicator)).not.toHaveProperty("insetInlineStart");
    });

    it("draws a check only while the indicator is empty and selected", () => {
      const rule = findRule(css, `${indicator}[data-state="checked"]:empty::after`);
      expect(rule).toMatchObject({ borderWidth: "0 2px 2px 0", borderColor: "currentColor" });
    });

    it("keeps the color of the row for an icon that replaces the check", () => {
      expect(findRule(css, `${indicator} svg`)).toMatchObject({ color: "inherit" });
    });
  });

  describe("label and separator", () => {
    it("makes the label small and medium weight, as in the dropdown menu", () => {
      expect(findRule(css, label)).toMatchObject({ fontSize: "0.875rem", fontWeight: "500" });
    });

    it("draws the separator as a hairline that reaches the edge of the surface", () => {
      expect(findRule(css, separator)).toMatchObject({
        height: "1px",
        backgroundColor: tokens.border,
        marginInline: "calc(0.25rem * -1)",
      });
    });
  });

  describe("motion", () => {
    it("animates in on open and out on closed, only without a reduced-motion preference", () => {
      expect(collectKeyframes(css)).toEqual(["kimak-select-in", "kimak-select-out"]);
      expect(findRule(css, `${content}[data-state="open"]`, motion)?.animation).toMatch(
        /^kimak-select-in /,
      );
      expect(findRule(css, `${content}[data-state="closed"]`, motion)?.animation).toMatch(
        /^kimak-select-out .* forwards$/,
      );
      // Nothing animates outside the media query.
      expect(findRule(css, `${content}[data-state="open"]`)).toBeUndefined();
      expect(findRule(css, `${content}[data-state="closed"]`)).toBeUndefined();
    });

    it.each(sides)("grows from the trigger on the %s side", (side) => {
      const rule = findRule(css, `${content}[data-side="${side}"]`, motion);
      expect(rule).toHaveProperty("--kimak-select-enter");
      expect(rule).toHaveProperty("transformOrigin");
    });

    it("does not animate the trigger, the rows, or the positioner", () => {
      const inner = css[motion] as Record<string, unknown>;
      for (const selector of Object.keys(inner)) {
        expect(selector.startsWith(content), selector).toBe(true);
      }
    });
  });
});

const popoverPositioner = '[data-scope="popover"][data-slot="positioner"]';
