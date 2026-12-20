import { createAnatomy } from "../anatomy.js";

/**
 * The parts of a collapsible: the root that groups the other two, the trigger that toggles, and
 * the content that is shown or hidden.
 */
export const collapsibleAnatomy = /* @__PURE__ */ createAnatomy("collapsible", [
  "root",
  "trigger",
  "content",
] as const);

/** The name of a collapsible part. */
export type CollapsiblePart = (typeof collapsibleAnatomy.parts)[number];
