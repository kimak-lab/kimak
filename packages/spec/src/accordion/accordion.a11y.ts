import type { KeyBinding } from "../types.js";
import type { AccordionPart } from "./accordion.anatomy.js";

/**
 * The keys of the accordion. The triggers are native buttons, which turn Enter and Space into a
 * click, so toggling needs no key handler. The accordion is not a roving-tabindex list: every
 * enabled trigger stays in the tab order, and the arrow keys are a shortcut between triggers
 * (WAI-ARIA accordion pattern).
 */
export const accordionKeyboard = [
  {
    key: "Enter",
    code: "Enter",
    slot: "trigger",
    when: "A trigger has focus and neither its item nor the accordion is disabled.",
    then: "Opens the item, or closes it when it is open. Without `multiple`, opening an item closes the others.",
  },
  {
    key: "Space",
    code: "Space",
    slot: "trigger",
    when: "A trigger has focus and neither its item nor the accordion is disabled.",
    then: "Opens the item, or closes it when it is open. Without `multiple`, opening an item closes the others.",
  },
  {
    key: "Arrow Down",
    code: "ArrowDown",
    slot: "trigger",
    when: "A trigger has focus and `orientation` is `vertical`.",
    then: "Moves focus to the next enabled trigger. Wraps around at the end while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Up",
    code: "ArrowUp",
    slot: "trigger",
    when: "A trigger has focus and `orientation` is `vertical`.",
    then: "Moves focus to the previous enabled trigger. Wraps around at the start while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Right",
    code: "ArrowRight",
    slot: "trigger",
    when: "A trigger has focus and `orientation` is `horizontal`.",
    then: "Moves focus to the next enabled trigger, or to the previous one when `dir` is `rtl`. Wraps around at the ends while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Arrow Left",
    code: "ArrowLeft",
    slot: "trigger",
    when: "A trigger has focus and `orientation` is `horizontal`.",
    then: "Moves focus to the previous enabled trigger, or to the next one when `dir` is `rtl`. Wraps around at the ends while `loop` is true.",
    preventDefault: true,
  },
  {
    key: "Home",
    code: "Home",
    slot: "trigger",
    when: "A trigger has focus.",
    then: "Moves focus to the first enabled trigger.",
    preventDefault: true,
  },
  {
    key: "End",
    code: "End",
    slot: "trigger",
    when: "A trigger has focus.",
    then: "Moves focus to the last enabled trigger.",
    preventDefault: true,
  },
] as const satisfies readonly KeyBinding<AccordionPart>[];

/** What the accordion does for assistive technology. */
export const accordionAria = [
  "Every trigger is a native `button` inside a heading, so Enter and Space toggle it without a key handler. The heading level is the consumer's choice: pick the one that fits the page outline.",
  "`aria-expanded` on the trigger is `true` while its item is open and `false` while it is closed.",
  "`aria-controls` on the trigger points at its content while that content is rendered. It is absent while the closed content is unmounted, so it never points at a missing element.",
  "The content has `role=region` and `aria-labelledby` naming its trigger, only while that trigger is rendered. With many items at once, consider that each open content adds a landmark to the page.",
  "Every enabled trigger is a tab stop: Tab moves through the triggers and the open contents in document order. The arrow keys, Home, and End are an additional shortcut between triggers and skip disabled ones.",
  "A disabled item, or a disabled accordion, cannot be toggled by the user. Its trigger is natively `disabled`, so it leaves the tab order. It still follows `value` and `setValue`.",
  "Without `multiple`, opening an item closes the others, and pressing the open item's trigger closes it, so every item can be closed.",
  "With `forceMount` the closed content stays in the DOM with the `hidden` attribute. Hidden content is not reachable by assistive technology, and it is not found by the browser's find-in-page.",
] as const;
