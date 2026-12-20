import { createAnatomy } from "../anatomy.js";

/**
 * The parts of an accordion: the root that groups the items, the item that pairs one header with
 * one content, the header that wraps the trigger, the trigger that toggles, the content that is
 * shown or hidden, and the body inside the content that carries the layout.
 */
export const accordionAnatomy = /* @__PURE__ */ createAnatomy("accordion", [
  "root",
  "item",
  "header",
  "trigger",
  "content",
  "body",
] as const);

/** The name of an accordion part. */
export type AccordionPart = (typeof accordionAnatomy.parts)[number];
