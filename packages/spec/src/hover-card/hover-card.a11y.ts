import type { KeyBinding } from "../types.js";
import type { HoverCardPart } from "./hover-card.anatomy.js";

/** Keys the hover card handles. */
export const hoverCardKeyboard = [
  {
    key: "Escape",
    code: "Escape",
    slot: "trigger",
    when: "The hover card is open and `closeOnEscape` is not `false`.",
    then: "Closes the hover card and keeps focus where it is. It closes before any dialog or popover the trigger sits in. It also closes the card while focus is inside the content; that focus is then lost, because the card unmounts.",
    preventDefault: true,
  },
  {
    key: "Tab",
    code: "Tab",
    slot: "trigger",
    when: "The hover card is open.",
    then: "Moves focus to the next tabbable element. The card stays open while that element is inside it, and closes once focus is in neither the trigger nor the card and the pointer is away.",
  },
  {
    key: "Shift + Tab",
    code: "Tab",
    shift: true,
    slot: "trigger",
    when: "The hover card is open.",
    then: "Moves focus to the previous tabbable element. The card stays open while that element is inside it, and closes once focus is in neither the trigger nor the card and the pointer is away.",
  },
] as const satisfies readonly KeyBinding<HoverCardPart>[];

/** What the hover card does for assistive technology. */
export const hoverCardAria = [
  "A hover card is supplementary: it previews what is behind a link for sighted users who hover or focus it. Everything in it must also be reachable by following the link, because the card is not announced to screen readers.",
  "The trigger has no ARIA attributes for the card. It stays a plain link, and the content has no role. Do not put the only copy of an action or of information in a hover card.",
  "Keyboard focus on the trigger opens the card after the open delay, as hover does. Focus that follows a pointer press does not open it, and a touch pointer never does: a tap follows the link.",
  "The card is dismissable (Escape), hoverable (the pointer can move onto the content, across the gap between the two, without closing it), and persistent (it stays until the pointer and focus have left both the trigger and the card, or it is dismissed).",
  "Opening never moves focus, and closing returns none. The content can hold links and text that can be selected; a link inside it can be focused and followed without the card closing first.",
  "The content is usually rendered in a portal at the end of the document, so Tab from the trigger goes to the next element of the page, not into the card. That is one more reason to keep the card supplementary: a keyboard user reaches its links only when the card is rendered next to the trigger. Pass `portalled={false}` to the product `HoverCardContent`, or leave `HoverCardPortal` out when you compose the headless parts.",
  "The arrow has `aria-hidden`.",
] as const;
