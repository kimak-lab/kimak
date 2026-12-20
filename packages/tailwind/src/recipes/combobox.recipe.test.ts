import { comboboxAnatomy, comboboxSizes } from "@kimak/spec";
import { describe, expect, it } from "vitest";
import {
  collectKeyframes,
  collectSelectors,
  findRule,
  unscopedSelectors,
} from "../testing/recipe-css";
import { mix, tokens } from "../theme";
import { comboboxRecipe } from "./combobox.recipe";
import { dropdownMenuRecipe, menuPanelLook, menuRowLook } from "./dropdown-menu.recipe";
import { inputRecipe, textControlLook } from "./input.recipe";
import { nativeSelectRecipe } from "./native-select.recipe";
import { popoverRecipe } from "./popover.recipe";
import { selectRecipe } from "./select.recipe";

const css = comboboxRecipe();
const selectors = collectSelectors(css);
const control = comboboxAnatomy.control.selector;
const input = comboboxAnatomy.input.selector;
const trigger = comboboxAnatomy.trigger.selector;
const clear = comboboxAnatomy.clear.selector;
const positioner = comboboxAnatomy.positioner.selector;
const content = comboboxAnatomy.content.selector;
const list = comboboxAnatomy.list.selector;
const item = comboboxAnatomy.item.selector;
const indicator = comboboxAnatomy["item-indicator"].selector;
const empty = comboboxAnatomy.empty.selector;
const label = comboboxAnatomy.label.selector;
const separator = comboboxAnatomy.separator.selector;
const motion = "@media (prefers-reduced-motion: no-preference)";
const sides = ["top", "right", "bottom", "left"] as const;

/** The heights of the Input recipe's sizes of the same names, which Select and Native Select share. */
const inputHeights = { sm: "2rem", md: "2.25rem" } as const;

const inputRoot = '[data-scope="input"][data-slot="root"]';

describe("comboboxRecipe", () => {
  it("only selects inside the combobox scope", () => {
    expect(unscopedSelectors(css, "combobox")).toEqual([]);
  });

  it("does not select the scope of the input, the select, the dropdown menu, or the popover whose look it shares", () => {
    const text = JSON.stringify(css);
    for (const scope of ["input", "select", "dropdown-menu", "popover"]) {
      expect(text).not.toContain(`data-scope="${scope}"`);
    }
  });

  it("styles every part but the group, the item text, and the hidden input", () => {
    // The group has no look of its own, the text takes the row's, and the hidden input is hidden
    // by the styles the machine writes.
    const unstyled = ["group", "item-text", "hiddenInput"];
    for (const part of comboboxAnatomy.parts.filter((name) => !unstyled.includes(name))) {
      const selector = comboboxAnatomy[part].selector;
      expect(
        selectors.some((entry) => entry.includes(selector)),
        part,
      ).toBe(true);
    }
    for (const part of unstyled) {
      const selector = comboboxAnatomy[part as (typeof comboboxAnatomy.parts)[number]].selector;
      expect(selectors.some((entry) => entry === selector)).toBe(false);
    }
  });

  describe("control", () => {
    it("has the chrome of Input and a full-width row layout", () => {
      expect(findRule(css, control)).toMatchObject({
        ...textControlLook(),
        display: "flex",
        alignItems: "center",
        width: "100%",
        position: "relative",
        cursor: "text",
      });
      expect(findRule(css, control)?.borderRadius).toBe(tokens.radiusMd);
    });

    it("has the same border as Input, Select, and Native Select", () => {
      const border = (rule: Record<string, unknown> | undefined) => ({
        borderWidth: rule?.borderWidth,
        borderStyle: rule?.borderStyle,
        borderColor: rule?.borderColor,
        borderRadius: rule?.borderRadius,
      });
      const controlRule = findRule(css, control);
      expect(controlRule?.borderColor).toBe(tokens.input);
      expect(border(controlRule)).toEqual(border(findRule(inputRecipe(), inputRoot)));
      expect(border(controlRule)).toEqual(
        border(findRule(selectRecipe(), '[data-scope="select"][data-slot="trigger"]')),
      );
      expect(border(controlRule)).toEqual(
        border(findRule(nativeSelectRecipe(), '[data-scope="native-select"][data-slot="select"]')),
      );
    });

    it("has the height of the Input size, md by default", () => {
      expect(findRule(css, control)).toMatchObject({ height: inputHeights.md });
      expect(findRule(inputRecipe(), inputRoot)?.height).toBe(inputHeights.md);
    });

    it.each(comboboxSizes)("sizes %s like the Input size of the same name", (size) => {
      const rule = findRule(css, `${control}[data-size="${size}"]`);
      expect(rule?.height).toBe(inputHeights[size]);
      const inputRule = findRule(inputRecipe(), `${inputRoot}[data-size="${size}"]`);
      expect(rule).toEqual({ height: inputRule?.height, padding: inputRule?.padding });
      const select = findRule(
        selectRecipe(),
        `[data-scope="select"][data-slot="trigger"][data-size="${size}"]`,
      );
      expect(select?.height).toBe(rule?.height);
    });

    it("shows the focus ring while the input inside has focus, from the machine or from the browser", () => {
      const focus = findRule(css, `${control}[data-focus], ${control}:focus-within`);
      expect(focus).toMatchObject({ outline: "none", borderColor: tokens.ring });
      expect(focus?.boxShadow).toContain("3px");
    });

    it("shows the invalid border, with the destructive halo while it has focus", () => {
      expect(findRule(css, `${control}[data-invalid]`)).toMatchObject({
        borderColor: tokens.destructive,
      });
      const invalidFocus = findRule(
        css,
        `${control}[data-invalid][data-focus], ${control}[data-invalid]:focus-within`,
      );
      expect(invalidFocus).toMatchObject({ borderColor: tokens.destructive });
      expect(invalidFocus?.boxShadow).toBe(`0 0 0 3px ${mix(tokens.destructive, 20)}`);
    });

    it("dims a disabled control and takes it away from the pointer", () => {
      expect(findRule(css, `${control}[data-disabled]`)).toMatchObject({
        pointerEvents: "none",
        cursor: "not-allowed",
        opacity: "0.5",
      });
    });

    it("has the dark surface of Input", () => {
      expect(findRule(css, `.dark ${control}`)).toMatchObject({
        backgroundColor: mix(tokens.input, 30),
      });
      expect(
        findRule(
          css,
          `.dark ${control}[data-invalid][data-focus], .dark ${control}[data-invalid]:focus-within`,
        ),
      ).toMatchObject({ boxShadow: `0 0 0 3px ${mix(tokens.destructive, 40)}` });
    });

    it("emits the state rules after the size rules, so the ring wins", () => {
      const order = selectors.indexOf(`${control}[data-focus], ${control}:focus-within`);
      for (const size of comboboxSizes) {
        expect(order).toBeGreaterThan(selectors.indexOf(`${control}[data-size="${size}"]`));
      }
      const invalid = selectors.indexOf(`${control}[data-invalid]`);
      expect(
        selectors.indexOf(
          `${control}[data-invalid][data-focus], ${control}[data-invalid]:focus-within`,
        ),
      ).toBeGreaterThan(order);
      expect(invalid).toBeGreaterThan(order);
    });

    it("has no outline or ring of its own while the input has no focus", () => {
      expect(findRule(css, control)).toMatchObject({ outline: "none" });
      expect(findRule(css, control)?.borderColor).toBe(tokens.input);
    });
  });

  describe("input", () => {
    it("has no chrome of its own: no border, background, shadow, or outline", () => {
      expect(findRule(css, input)).toMatchObject({
        border: "0",
        backgroundColor: "transparent",
        boxShadow: "none",
        outline: "none",
        padding: "0",
      });
    });

    it("fills the row, shrinks below its content, and inherits the font and the color", () => {
      expect(findRule(css, input)).toMatchObject({
        flex: "1 1 auto",
        minWidth: "0",
        color: "inherit",
        font: "inherit",
      });
    });

    it("has the placeholder and the selection of Input", () => {
      expect(findRule(css, `${input}::placeholder`)).toEqual({
        color: tokens.mutedForeground,
        opacity: "1",
      });
      expect(findRule(css, `${input}::selection`)).toEqual({
        backgroundColor: tokens.primary,
        color: tokens.primaryForeground,
      });
      expect(
        findRule(inputRecipe(), '[data-scope="input"][data-slot="root"]::placeholder'),
      ).toEqual(findRule(css, `${input}::placeholder`));
    });

    it("shows the not-allowed cursor while disabled", () => {
      expect(findRule(css, `${input}:disabled`)).toEqual({ cursor: "not-allowed" });
    });

    it("draws no ring of its own: the control shows it", () => {
      expect(selectors.some((entry) => entry.includes(input) && entry.includes(":focus"))).toBe(
        false,
      );
    });
  });

  describe("trigger and clear", () => {
    const both = `${trigger}, ${clear}`;

    it("are small square ghost buttons, muted, with a pointer cursor", () => {
      expect(findRule(css, both)).toMatchObject({
        inlineSize: "1.25rem",
        blockSize: "1.25rem",
        flexShrink: "0",
        border: "0",
        backgroundColor: "transparent",
        color: tokens.mutedForeground,
        cursor: "pointer",
      });
    });

    it("take the accent while the pointer is over an enabled button", () => {
      expect(findRule(css, `${trigger}:enabled:hover, ${clear}:enabled:hover`)).toEqual({
        backgroundColor: tokens.accent,
        color: tokens.accentForeground,
      });
    });

    it("are dimmed and out of the pointer's reach while disabled", () => {
      expect(
        findRule(
          css,
          `${trigger}:disabled, ${clear}:disabled, ${trigger}[data-disabled], ${clear}[data-disabled]`,
        ),
      ).toMatchObject({ pointerEvents: "none", cursor: "not-allowed", opacity: "0.5" });
    });

    it("do not dim twice inside a disabled control", () => {
      expect(
        findRule(css, `${control}[data-disabled] ${trigger}, ${control}[data-disabled] ${clear}`),
      ).toEqual({
        opacity: "1",
      });
    });

    it("show a focus ring when something does focus them", () => {
      expect(findRule(css, `${trigger}:focus-visible, ${clear}:focus-visible`)).toMatchObject({
        outline: "none",
        borderColor: tokens.ring,
      });
    });

    it("draw a chevron only while the trigger is empty", () => {
      expect(selectors).toContain(`${trigger}:empty::before`);
      expect(findRule(css, `${trigger}:empty::before`)).toMatchObject({
        content: '""',
        borderColor: "currentColor",
        transform: "rotate(45deg)",
      });
      // An icon put there is sized instead.
      expect(findRule(css, `${trigger} > svg, ${clear} > svg`)).toEqual({
        width: "1rem",
        height: "1rem",
      });
    });

    it("draw a cross only while the clear button is empty, with both bars in one cell", () => {
      const before = findRule(css, `${clear}:empty::before`);
      const after = findRule(css, `${clear}:empty::after`);
      expect(before).toMatchObject({
        content: '""',
        gridArea: "1 / 1",
        transform: "rotate(45deg)",
      });
      expect(after).toMatchObject({
        content: '""',
        gridArea: "1 / 1",
        transform: "rotate(-45deg)",
      });
      expect(findRule(css, both)).toMatchObject({ display: "grid", placeItems: "center" });
      expect(selectors.some((entry) => entry.includes(`${trigger}:empty::after`))).toBe(false);
    });

    it("draw no glyph while they hold an icon: the rules select only the empty button", () => {
      const glyphRules = selectors.filter(
        (entry) => entry.includes("::before") || entry.includes("::after"),
      );
      for (const entry of glyphRules.filter(
        (rule) => !rule.includes(input) && !rule.includes(indicator),
      )) {
        expect(entry, entry).toContain(":empty");
      }
    });
  });

  describe("popup", () => {
    it("stacks the positioner at the level of dialogs and popovers", () => {
      const level = findRule(
        popoverRecipe(),
        '[data-scope="popover"][data-slot="positioner"]',
      )?.zIndex;
      expect(level).toBe("50");
      expect(findRule(css, positioner)).toEqual({ zIndex: level });
    });

    it("gives the popup the surface of the select list, at least as wide as the control", () => {
      // The popup takes the panel, and gives up its scrolling to the list.
      const { overflowX, overflowY, ...surface } = menuPanelLook();
      expect([overflowX, overflowY]).toEqual(["hidden", "auto"]);
      expect(findRule(css, content)).toMatchObject({
        ...surface,
        minWidth: "var(--kimak-anchor-width)",
      });
      expect(findRule(css, content)?.minWidth).toBe(
        findRule(selectRecipe(), '[data-scope="select"][data-slot="content"]')?.minWidth,
      );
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

    it("caps the popup at the space the positioner measured and lays out the list and the message in a column", () => {
      expect(findRule(css, content)).toMatchObject({
        maxHeight: "var(--kimak-available-height, none)",
        display: "flex",
        flexDirection: "column",
      });
    });

    it("lets the list scroll and the popup clip nothing, so the empty message stays whole", () => {
      expect(findRule(css, content)).toMatchObject({ overflowX: "visible", overflowY: "visible" });
      expect(findRule(css, list)).toMatchObject({
        flex: "1 1 auto",
        minHeight: "0",
        overflowY: "auto",
        overflowX: "hidden",
      });
      expect(findRule(css, empty)).toMatchObject({ flex: "none" });
    });

    it("lets the list reach the padding of the popup, so a separator reaches the edge", () => {
      expect(findRule(css, list)).toMatchObject({
        marginInline: "calc(0.25rem * -1)",
        paddingInline: "0.25rem",
      });
      expect(findRule(css, separator)?.marginInline).toBe("calc(0.25rem * -1)");
    });

    it("keeps a closing popup and its positioner from taking the pointer", () => {
      expect(
        findRule(css, `${positioner}[data-state="closed"], ${content}[data-state="closed"]`),
      ).toEqual({ pointerEvents: "none" });
    });
  });

  describe("empty", () => {
    it("is centered, muted, and padded", () => {
      expect(findRule(css, empty)).toMatchObject({
        textAlign: "center",
        color: tokens.mutedForeground,
        padding: "1.5rem 0.5rem",
        fontSize: "0.875rem",
      });
    });

    it("leaves its display to the hidden attribute, so a force-mounted message stays hidden", () => {
      expect(findRule(css, empty)).not.toHaveProperty("display");
    });
  });

  describe("rows", () => {
    it("lays an item out as a row of the select list, with room at the end for the check", () => {
      expect(findRule(css, item)).toMatchObject({ ...menuRowLook(), paddingInlineEnd: "2rem" });
      expect(findRule(css, item)).toEqual(
        findRule(selectRecipe(), '[data-scope="select"][data-slot="item"]'),
      );
    });

    it("uses the highlight as the only focus indication, in the accent colors", () => {
      expect(findRule(css, `${item}[data-highlighted]`)).toEqual({
        backgroundColor: tokens.accent,
        color: tokens.accentForeground,
      });
      expect(findRule(css, item)).toMatchObject({ outline: "none" });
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
    it("makes the label small and medium weight, as in the select list", () => {
      expect(findRule(css, label)).toMatchObject({ fontSize: "0.875rem", fontWeight: "500" });
    });

    it("draws the separator as a hairline", () => {
      expect(findRule(css, separator)).toMatchObject({
        height: "1px",
        backgroundColor: tokens.border,
      });
    });
  });

  describe("motion", () => {
    it("animates in on open and out on closed, only without a reduced-motion preference", () => {
      expect(collectKeyframes(css)).toEqual(["kimak-combobox-in", "kimak-combobox-out"]);
      expect(findRule(css, `${content}[data-state="open"]`, motion)?.animation).toMatch(
        /^kimak-combobox-in /,
      );
      expect(findRule(css, `${content}[data-state="closed"]`, motion)?.animation).toMatch(
        /^kimak-combobox-out .* forwards$/,
      );
      // Nothing animates outside the media query.
      expect(findRule(css, `${content}[data-state="open"]`)).toBeUndefined();
      expect(findRule(css, `${content}[data-state="closed"]`)).toBeUndefined();
    });

    it.each(sides)("grows from the control on the %s side", (side) => {
      const rule = findRule(css, `${content}[data-side="${side}"]`, motion);
      expect(rule).toHaveProperty("--kimak-combobox-enter");
      expect(rule).toHaveProperty("transformOrigin");
    });

    it("does not animate the control, the rows, or the positioner", () => {
      const inner = css[motion] as Record<string, unknown>;
      for (const selector of Object.keys(inner)) {
        expect(selector.startsWith(content), selector).toBe(true);
      }
    });
  });
});
