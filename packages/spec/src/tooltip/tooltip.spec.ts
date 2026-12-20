import type { ComponentSpec } from "../types.js";
import { tooltipAria, tooltipKeyboard } from "./tooltip.a11y.js";
import type { TooltipPart } from "./tooltip.anatomy.js";
import { tooltipParts } from "./tooltip.parts.js";
import type { TooltipEvents, TooltipProps } from "./tooltip.types.js";

/** The full contract of the tooltip. */
export const tooltipSpec = {
  name: "tooltip",
  kind: "machine",
  description:
    "A short text label that describes its trigger. It opens when the pointer rests on the trigger or the trigger receives keyboard focus, stays open while the pointer moves onto it, and closes on Escape, on a press outside it, and when the trigger is pressed. Because any press outside closes it, a button elsewhere cannot toggle a controlled tooltip: let it only open the tooltip. Tooltips in one `TooltipProvider` skip the open delay after the first one has been shown.",
  parts: tooltipParts,
  props: {
    id: {
      type: "string",
      description:
        "The base of the part ids: each part gets `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<TooltipPart, string>>",
      description: "Overrides generated ids for individual parts.",
    },
    dir: { type: '"ltr" | "rtl"', description: "Text direction.", default: "ltr" },
    open: {
      type: "boolean",
      description: "Controlled open state. Pair with `onOpenChange`.",
      controlled: true,
    },
    defaultOpen: {
      type: "boolean",
      description: "Initial open state when uncontrolled.",
      default: "false",
    },
    openDelay: {
      type: "number",
      description:
        "How long the pointer must rest on the trigger before the tooltip opens, in ms. Keyboard focus opens it at once. A tooltip inside a `TooltipProvider` uses the provider's value when this prop is not set.",
      default: "700",
    },
    closeDelay: {
      type: "number",
      description:
        "How long after the pointer leaves the trigger and the content the tooltip closes, in ms. A tooltip inside a `TooltipProvider` uses the provider's value when this prop is not set.",
      default: "0",
    },
    disabled: {
      type: "boolean",
      description: "The tooltip never opens, and an open tooltip closes.",
      default: "false",
    },
    side: {
      type: '"top" | "right" | "bottom" | "left"',
      description:
        "Preferred side of the trigger. Flips to the opposite side when it does not fit.",
      default: "top",
    },
    align: {
      type: '"start" | "center" | "end"',
      description: "Alignment against the trigger on the cross axis. `start` / `end` follow `dir`.",
      default: "center",
    },
    sideOffset: {
      type: "number",
      description: "Gap between the trigger and the positioner, in px.",
      default: "6",
    },
    collisionPadding: {
      type: "number",
      description: "Minimum distance from the viewport edge, in px.",
      default: "8",
    },
    closeOnEscape: {
      type: "boolean",
      description: "Close when Escape is pressed.",
      default: "true",
    },
    closeOnPointerDown: {
      type: "boolean",
      description: "Close when the trigger is pressed, because the user is acting on the control.",
      default: "true",
    },
  },
  events: {
    onOpenChange: {
      payload: "boolean",
      description: "Fired when the tooltip requests an open state change.",
    },
  },
  keyboard: tooltipKeyboard,
  aria: tooltipAria,
  presence: {
    parts: ["positioner", "content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<TooltipPart, keyof TooltipProps, keyof TooltipEvents>;
