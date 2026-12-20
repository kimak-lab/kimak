import type { KeyBinding } from "../types.js";
import type { TooltipPart } from "./tooltip.anatomy.js";

/** Keys the tooltip handles. */
export const tooltipKeyboard = [
  {
    key: "Escape",
    code: "Escape",
    slot: "trigger",
    when: "The tooltip is open and `closeOnEscape` is not `false`.",
    then: "Closes the tooltip and keeps focus on the trigger. It closes before any dialog or popover the trigger sits in.",
    preventDefault: true,
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "trigger",
    when: "The tooltip is open.",
    then: "Moves focus to the next tabbable element and closes the tooltip.",
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "trigger",
    when: "The tooltip is open.",
    then: "Moves focus to the previous tabbable element and closes the tooltip.",
  },
] as const satisfies readonly KeyBinding<TooltipPart>[];

/** What the tooltip does for assistive technology. */
export const tooltipAria = [
  'The content has `role="tooltip"`. It is never focusable and must not hold interactive content: use a Popover or a Hover Card for that.',
  "The trigger has `aria-describedby` that points at the content only while the tooltip is open and the content is rendered.",
  "A tooltip describes its trigger, it does not name it. An icon-only trigger still needs its own accessible name, for example `aria-label`.",
  "Keyboard focus on the trigger opens the tooltip at once. Focus that follows a pointer press does not, and a touch pointer does not open it on hover.",
  "The tooltip is dismissable (Escape), hoverable (the pointer can move onto the content without closing it), and persistent (it stays until the pointer or focus leaves, or it is dismissed).",
  "The arrow has `aria-hidden`.",
] as const;
