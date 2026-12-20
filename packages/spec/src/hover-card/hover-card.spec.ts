import type { ComponentSpec } from "../types.js";
import { hoverCardAria, hoverCardKeyboard } from "./hover-card.a11y.js";
import type { HoverCardPart } from "./hover-card.anatomy.js";
import { hoverCardParts } from "./hover-card.parts.js";
import type { HoverCardEvents, HoverCardProps } from "./hover-card.types.js";

/** The full contract of the hover card. */
export const hoverCardSpec = {
  name: "hover-card",
  kind: "machine",
  description:
    "A card that previews what is behind a link when a sighted user hovers or focuses it, such as a profile or a link preview. It is supplementary: everything in it must also be reachable by following the link. It opens after a delay, stays open while the pointer or focus is on the trigger or the card, and closes on Escape or on a press outside it.",
  parts: hoverCardParts,
  props: {
    id: {
      type: "string",
      description:
        "The base of the part ids: each part gets `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<HoverCardPart, string>>",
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
        "How long a mouse or pen pointer must rest on the trigger, or keyboard focus must stay on it, before the card opens, in ms. A touch pointer never opens the card.",
      default: "700",
    },
    closeDelay: {
      type: "number",
      description:
        "How long after the pointer has left the trigger and the card, and focus is in neither, the card closes, in ms.",
      default: "300",
    },
    disabled: {
      type: "boolean",
      description: "The card never opens, and an open card closes.",
      default: "false",
    },
    side: {
      type: '"top" | "right" | "bottom" | "left"',
      description:
        "Preferred side of the trigger. Flips to the opposite side when it does not fit.",
      default: "bottom",
    },
    align: {
      type: '"start" | "center" | "end"',
      description: "Alignment against the trigger on the cross axis. `start` / `end` follow `dir`.",
      default: "center",
    },
    sideOffset: {
      type: "number",
      description: "Gap between the trigger and the positioner, in px.",
      default: "4",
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
  },
  events: {
    onOpenChange: {
      payload: "boolean",
      description: "Fired when the hover card requests an open state change.",
    },
  },
  keyboard: hoverCardKeyboard,
  aria: hoverCardAria,
  presence: {
    parts: ["positioner", "content"],
    forceMount: false,
  },
} as const satisfies ComponentSpec<HoverCardPart, keyof HoverCardProps, keyof HoverCardEvents>;
