import type { PartContract, PropContract } from "../types.js";
import type { HoverCardPart } from "./hover-card.anatomy.js";

const openStates = ["open", "closed"] as const;

const forceMount = {
  type: "boolean",
  description:
    "Keeps the part mounted while closed, for exit animations driven by your own code or for content that must stay in the DOM.",
  default: "false",
} as const satisfies PropContract;

/** The part contracts of the hover card. */
export const hoverCardParts = {
  trigger: {
    slot: "trigger",
    tag: "a",
    description:
      "The element the hover card previews, normally a link. It opens the card on hover and on keyboard focus after the open delay, and keeps its own semantics: the card adds no ARIA to it.",
    dataAttrs: ["data-state"],
    dataStates: openStates,
  },
  positioner: {
    slot: "positioner",
    tag: "div",
    description: "The fixed-position wrapper that places the content next to the trigger.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: openStates,
    props: { forceMount },
    cssVars: {
      "--kimak-available-width":
        "The width the content can take without leaving the viewport, in px.",
      "--kimak-available-height":
        "The height the content can take without leaving the viewport, in px.",
      "--kimak-anchor-width": "The width of the trigger, in px.",
      "--kimak-anchor-height": "The height of the trigger, in px.",
      "--kimak-arrow-x":
        "The distance from the left edge of the positioner to the center of an arrow that points at the trigger, in px. Set when the card is on the `top` or `bottom` side.",
      "--kimak-arrow-y":
        "The distance from the top edge of the positioner to the center of an arrow that points at the trigger, in px. Set when the card is on the `left` or `right` side.",
    },
  },
  content: {
    slot: "content",
    tag: "div",
    description:
      "The card. It has no role and is not announced. It can hold links and text, stays open while the pointer is on it or focus is inside it, and its text can be selected.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: openStates,
    props: { forceMount },
  },
  arrow: {
    slot: "arrow",
    tag: "div",
    description:
      "A decorative pointer toward the trigger. Place it inside the content and position it with `--kimak-arrow-x` and `--kimak-arrow-y`.",
    dataAttrs: ["data-side", "data-align"],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<HoverCardPart, PartContract<HoverCardPart>>;
