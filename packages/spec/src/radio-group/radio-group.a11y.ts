import type { KeyBinding } from "../types.js";
import type { RadioGroupPart } from "./radio-group.anatomy.js";

/**
 * The keys of the radio group (WAI-ARIA radio group pattern). The group is one tab stop with a
 * roving tabindex. Every arrow key moves focus and checks the item it lands on, in both
 * orientations, as on native radios; Left and Right swap in right-to-left text. Space checks the
 * focused item. Enter does not check: it submits the form the way it does on a native radio.
 */
export const radioGroupKeyboard = [
  {
    key: "Tab",
    code: "Tab",
    slot: "root",
    when: "Focus is on the element before the group.",
    then: "Moves focus into the group: to the checked item, or to the first enabled item when no enabled item is checked. It does not check the item.",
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
    key: "Arrow Down",
    code: "ArrowDown",
    slot: "item",
    when: "An item has focus.",
    then: "Moves focus to the next enabled item and checks it, unless the group is read-only. Wraps around at the end while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Right",
    code: "ArrowRight",
    slot: "item",
    when: "An item has focus.",
    then: "Moves focus to the next enabled item, or to the previous one when `dir` is `rtl`, and checks it, unless the group is read-only. Wraps around at the ends while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Up",
    code: "ArrowUp",
    slot: "item",
    when: "An item has focus.",
    then: "Moves focus to the previous enabled item and checks it, unless the group is read-only. Wraps around at the start while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Left",
    code: "ArrowLeft",
    slot: "item",
    when: "An item has focus.",
    then: "Moves focus to the previous enabled item, or to the next one when `dir` is `rtl`, and checks it, unless the group is read-only. Wraps around at the ends while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Space",
    code: "Space",
    slot: "item",
    when: "An enabled item has focus and the group is not read-only.",
    then: "Checks the focused item. A checked item stays checked: a radio cannot be unchecked.",
  },
  {
    key: "Enter",
    code: "Enter",
    slot: "item",
    when: "An item has focus.",
    then: "Does not check the item. Inside a form it submits the form the way a native radio does: it clicks the form's first submit button, or submits a form without one.",
    preventDefault: true,
  },
] as const satisfies readonly KeyBinding<RadioGroupPart>[];

/** What the radio group does for assistive technology. */
export const radioGroupAria = [
  "The root has role=radiogroup. It is not labelable by `<label for>`: name it with aria-label or aria-labelledby. Inside a Field the root is labelled by the FieldLabel (aria-labelledby) and described by the field's description and error (aria-describedby).",
  "Every item is a native button with role=radio and aria-checked. Name each item with a `<label for>` that points at the item's `id`, with a `<label>` that wraps the item, or with aria-label.",
  "Clicking an item's label checks it once: the item is the label's first labelable descendant, because its hidden input comes after it.",
  "The root carries aria-required, aria-readonly, and aria-invalid; the items also carry aria-invalid, so the state is announced on the radio that has focus. aria-orientation mirrors `orientation`. Disabled items are natively disabled.",
  "The group is one tab stop. While focus is outside, the root has tabindex=0 and forwards focus to the checked item, or to the first enabled item, without checking it. While an item has focus, that item has tabindex=0 and every other item and the root have tabindex=-1.",
  "Focus alone never checks an item: Tab and a click on the group's padding do not change the value. The arrow keys, Space, and a click do.",
  "A read-only group stays focusable and announced as read-only, and the arrow keys still move focus, but no key, click, or label click checks an item.",
  "A disabled group disables every item and is not a tab stop. When every item is disabled one by one, the group stays a tab stop and the root itself takes focus; set `disabled` on the group instead.",
  "The indicator is aria-hidden: the state is announced from aria-checked, not from the mark.",
  "Each hidden input is aria-hidden and out of the tab order; when native validation focuses one, focus moves to its item.",
] as const;
