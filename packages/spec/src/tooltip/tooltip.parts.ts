import type { PartContract, PropContract } from "../types.js";
import type { TooltipPart } from "./tooltip.anatomy.js";

const openStates = ["open", "closed"] as const;

const forceMount = {
  type: "boolean",
  description:
    "Keeps the part mounted while closed, for exit animations driven by your own code or for content that must stay in the DOM.",
  default: "false",
} as const satisfies PropContract;

/** The part contracts of the tooltip. */
export const tooltipParts = {
  trigger: {
    slot: "trigger",
    tag: "button",
    description:
      "The element the tooltip describes. It opens the tooltip on hover and on keyboard focus.",
    dataAttrs: ["data-state"],
    dataStates: openStates,
    ariaAttrs: ["aria-describedby"],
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
        "The distance from the left edge of the positioner to the center of an arrow that points at the trigger, in px. Set when the tooltip is on the `top` or `bottom` side.",
      "--kimak-arrow-y":
        "The distance from the top edge of the positioner to the center of an arrow that points at the trigger, in px. Set when the tooltip is on the `left` or `right` side.",
    },
  },
  content: {
    slot: "content",
    tag: "div",
    role: "tooltip",
    description:
      "The tooltip bubble. It describes the trigger, is never focusable, and holds text only. `data-instant` is present while it is open and the opening did not wait for the open delay (keyboard focus, or a tooltip that followed another one in a `TooltipProvider`), so a recipe can skip the enter animation.",
    dataAttrs: ["data-state", "data-side", "data-align", "data-instant"],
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
} as const satisfies Record<TooltipPart, PartContract<TooltipPart>>;
