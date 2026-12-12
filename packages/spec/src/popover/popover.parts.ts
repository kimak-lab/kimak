import type { PartContract, PropContract } from "../types.js";
import type { PopoverPart } from "./popover.anatomy.js";

const openStates = ["open", "closed"] as const;

const forceMount = {
  type: "boolean",
  description:
    "Keeps the part mounted while closed, for exit animations driven by your own code or for content that must stay in the DOM.",
  default: "false",
} as const satisfies PropContract;

/** The part contracts of the popover. */
export const popoverParts = {
  trigger: {
    slot: "trigger",
    tag: "button",
    description: "The button that toggles the popover and anchors it.",
    dataAttrs: ["data-state"],
    dataStates: openStates,
    ariaAttrs: ["aria-haspopup", "aria-expanded", "aria-controls"],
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
    },
  },
  content: {
    slot: "content",
    tag: "div",
    role: "dialog",
    description: "The dialog that holds the popover content.",
    dataAttrs: ["data-state", "data-side", "data-align"],
    dataStates: openStates,
    ariaAttrs: ["aria-labelledby", "aria-describedby"],
    props: { forceMount },
  },
  title: {
    slot: "title",
    tag: "h2",
    description: "The heading that labels the content.",
    dataAttrs: [],
  },
  description: {
    slot: "description",
    tag: "p",
    description: "The text that describes the content.",
    dataAttrs: [],
  },
  close: {
    slot: "close",
    tag: "button",
    description: "A button that closes the popover and returns focus to the trigger.",
    dataAttrs: [],
  },
} as const satisfies Record<PopoverPart, PartContract<PopoverPart>>;
