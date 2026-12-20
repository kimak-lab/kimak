import type { KeyBinding } from "../types.js";
import type { CollapsiblePart } from "./collapsible.anatomy.js";

/**
 * The keys of the collapsible. The trigger is a native button, which turns Enter and Space into
 * a click, so the component has no key handler of its own.
 */
export const collapsibleKeyboard = [
  {
    key: "Enter",
    code: "Enter",
    slot: "trigger",
    when: "The trigger has focus and the collapsible is not disabled.",
    then: "Opens the content, or closes it when it is open.",
  },
  {
    key: "Space",
    code: "Space",
    slot: "trigger",
    when: "The trigger has focus and the collapsible is not disabled.",
    then: "Opens the content, or closes it when it is open.",
  },
] as const satisfies readonly KeyBinding<CollapsiblePart>[];

/** What the collapsible does for assistive technology. */
export const collapsibleAria = [
  "The trigger is a native `button`, so Enter and Space toggle it without a key handler.",
  "`aria-expanded` on the trigger is `true` while the collapsible is open and `false` while it is closed.",
  "`aria-controls` on the trigger points at the content while the content is rendered. It is absent while the closed content is unmounted, so it never points at a missing element.",
  "The content has no role: the state is announced from `aria-expanded` on the trigger, and the content stays a plain part of the page.",
  "A disabled collapsible cannot be toggled by the user. Its trigger is natively `disabled`, so it leaves the tab order, and it ignores clicks, Enter, and Space. It still follows `open` and `setOpen`.",
  "With `forceMount` the closed content stays in the DOM with the `hidden` attribute. Hidden content is not reachable by assistive technology, and it is not found by the browser's find-in-page.",
] as const;
