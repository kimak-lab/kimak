import type { KeyBinding } from "../types.js";
import type { TabsPart } from "./tabs.anatomy.js";

/**
 * The keys of tabs. The list is one tab stop with a roving tabindex: Tab enters it and leaves it
 * for the active panel, and the arrow keys move focus between the enabled tabs (WAI-ARIA tabs
 * pattern). With `activationMode` `automatic` moving focus also selects; Space and Enter select
 * the focused tab natively, which is what `manual` mode needs.
 */
export const tabsKeyboard = [
  {
    key: "Tab",
    code: "Tab",
    slot: "list",
    when: "Focus is on the element before the tabs.",
    then: "Moves focus into the list: to the active tab, or to the first enabled tab when none is active.",
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "trigger",
    when: "A tab has focus.",
    then: "Moves focus out of the list, to the active panel, which is focusable.",
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "trigger",
    when: "A tab has focus.",
    then: "Moves focus out of the list, to the tabbable element before it.",
  },
  {
    key: "Arrow Right",
    code: "ArrowRight",
    slot: "trigger",
    when: "A tab has focus and `orientation` is `horizontal`.",
    then: "Moves focus to the next enabled tab, or to the previous one when `dir` is `rtl`, and selects it while `activationMode` is `automatic`. Wraps around at the ends while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Left",
    code: "ArrowLeft",
    slot: "trigger",
    when: "A tab has focus and `orientation` is `horizontal`.",
    then: "Moves focus to the previous enabled tab, or to the next one when `dir` is `rtl`, and selects it while `activationMode` is `automatic`. Wraps around at the ends while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Down",
    code: "ArrowDown",
    slot: "trigger",
    when: "A tab has focus and `orientation` is `vertical`.",
    then: "Moves focus to the next enabled tab and selects it while `activationMode` is `automatic`. Wraps around at the end while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Up",
    code: "ArrowUp",
    slot: "trigger",
    when: "A tab has focus and `orientation` is `vertical`.",
    then: "Moves focus to the previous enabled tab and selects it while `activationMode` is `automatic`. Wraps around at the start while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Home",
    code: "Home",
    slot: "trigger",
    when: "A tab has focus.",
    then: "Moves focus to the first enabled tab and selects it while `activationMode` is `automatic`.",
    preventDefault: true,
  },
  {
    key: "End",
    code: "End",
    slot: "trigger",
    when: "A tab has focus.",
    then: "Moves focus to the last enabled tab and selects it while `activationMode` is `automatic`.",
    preventDefault: true,
  },
  {
    key: "Space",
    code: "Space",
    slot: "trigger",
    when: "An enabled tab has focus.",
    then: "Selects the tab and shows its panel. It matters while `activationMode` is `manual`, where focus alone does not select.",
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "trigger",
    when: "An enabled tab has focus.",
    then: "Selects the tab and shows its panel. It matters while `activationMode` is `manual`, where focus alone does not select.",
  },
] as const satisfies readonly KeyBinding<TabsPart>[];

/** What tabs do for assistive technology. */
export const tabsAria = [
  "The list has role=tablist and aria-orientation. Name it with aria-label or aria-labelledby.",
  "Every trigger is a native button with role=tab and aria-selected. Its aria-controls names its panel, and only while that panel is rendered, so a tab never points at a panel that is not in the DOM.",
  "Every panel has role=tabpanel and aria-labelledby naming its trigger, only while that trigger is rendered. The panel is focusable (tabindex=0), so a keyboard user can reach panel content that has nothing focusable in it.",
  "The list is one tab stop. While focus is outside, the list has tabindex=0 and forwards focus to the active tab, or to the first enabled tab. While a tab has focus, that tab has tabindex=0 and every other tab and the list have tabindex=-1. Tab then leaves the list for the active panel.",
  "Disabled triggers are natively disabled, and the arrow keys skip them.",
  "With `activationMode` `automatic`, focus selects, so a screen reader user hears the new panel as they arrow through the tabs. Use `manual` when showing a panel is slow or has side effects: the arrow keys only move focus and Space or Enter selects.",
  "Without a value no tab is selected and no panel shows. Give the tabs a `defaultValue`.",
  "Use tabs to switch between panels of one page. For navigation between pages, use links.",
] as const;
