import type { KeyBinding } from "../types.js";
import type { ToggleGroupPart } from "./toggle-group.anatomy.js";

/**
 * The keys of the toggle group. The group is one tab stop with a roving tabindex: Tab enters and
 * leaves it, and the arrow keys move focus between the enabled items without pressing them
 * (WAI-ARIA toolbar pattern). Space and Enter press the focused item natively.
 */
export const toggleGroupKeyboard = [
  {
    key: "Tab",
    code: "Tab",
    slot: "root",
    when: "Focus is on the element before the group.",
    then: "Moves focus into the group: to the first pressed item, or to the first enabled item when none is pressed.",
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "item",
    when: "An item has focus.",
    then: "Moves focus out of the group, to the next tabbable element after it.",
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "item",
    when: "An item has focus.",
    then: "Moves focus out of the group, to the tabbable element before it.",
  },
  {
    key: "Arrow Right",
    code: "ArrowRight",
    slot: "item",
    when: "An item has focus and `orientation` is `horizontal`.",
    then: "Moves focus to the next enabled item, or to the previous one when `dir` is `rtl`. Wraps around at the ends while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Left",
    code: "ArrowLeft",
    slot: "item",
    when: "An item has focus and `orientation` is `horizontal`.",
    then: "Moves focus to the previous enabled item, or to the next one when `dir` is `rtl`. Wraps around at the ends while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Down",
    code: "ArrowDown",
    slot: "item",
    when: "An item has focus and `orientation` is `vertical`.",
    then: "Moves focus to the next enabled item. Wraps around at the end while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Up",
    code: "ArrowUp",
    slot: "item",
    when: "An item has focus and `orientation` is `vertical`.",
    then: "Moves focus to the previous enabled item. Wraps around at the start while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Home",
    code: "Home",
    slot: "item",
    when: "An item has focus.",
    then: "Moves focus to the first enabled item.",
    preventDefault: true,
  },
  {
    key: "End",
    code: "End",
    slot: "item",
    when: "An item has focus.",
    then: "Moves focus to the last enabled item.",
    preventDefault: true,
  },
  {
    key: "Space",
    code: "Space",
    slot: "item",
    when: "An enabled item has focus.",
    then: "Turns the item on or off. Without `multiple`, turning an item on turns the pressed one off.",
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "item",
    when: "An enabled item has focus.",
    then: "Turns the item on or off. Without `multiple`, turning an item on turns the pressed one off.",
  },
] as const satisfies readonly KeyBinding<ToggleGroupPart>[];

/** What the toggle group does for assistive technology. */
export const toggleGroupAria = [
  "The root has role=group. Name it with aria-label or aria-labelledby.",
  "Every item is a native button with aria-pressed, with or without `multiple`. The items are toggle buttons: the arrow keys move focus without pressing, and the pressed item can always be turned off, so the radio-group roles would promise behavior the group does not have.",
  "Keep each item's accessible name the same in both states; aria-pressed announces the state. Icon-only items need aria-label.",
  "The group is one tab stop. While focus is outside, the root has tabindex=0 and forwards focus to the first pressed item, or to the first enabled item. While an item has focus, that item has tabindex=0 and every other item and the root have tabindex=-1.",
  "Disabled items are natively disabled and the arrow keys skip them. A disabled group disables every item and is not a tab stop. When every item is disabled one by one, the group stays a tab stop and the root itself takes focus; set `disabled` on the group instead.",
  "Use a Toggle Group for on/off state. For a row of action buttons, use a Button Group.",
] as const;
