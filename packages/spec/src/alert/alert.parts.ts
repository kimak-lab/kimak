import type { PartContract } from "../types.js";
import type { AlertPart } from "./alert.anatomy.js";

/** The part contracts of the alert. */
export const alertParts = {
  root: {
    slot: "root",
    tag: "div",
    // No static `role`: it is the consumer's choice through the `role` prop, unset by default.
    description:
      'The callout. It has no role by default; pass role="status" or role="alert" when it appears in response to something the user did.',
    dataAttrs: [],
  },
  icon: {
    slot: "icon",
    tag: "div",
    description:
      "An optional icon at the start, in the current text color. It spans the title and description rows and is hidden from assistive technology.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
  title: {
    slot: "title",
    tag: "div",
    description: "A short summary of the message.",
    dataAttrs: [],
  },
  description: {
    slot: "description",
    tag: "div",
    description:
      "The details of the message, in the muted color. It can hold paragraphs and links.",
    dataAttrs: [],
  },
} as const satisfies Record<AlertPart, PartContract<AlertPart>>;
