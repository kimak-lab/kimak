import { createAnatomy } from "../anatomy.js";

/**
 * The parts of a radio group: the `role="radiogroup"` container, its `role="radio"` items, the
 * indicator inside each item, and the visually hidden native radio after each item that carries
 * the form value.
 */
export const radioGroupAnatomy = /* @__PURE__ */ createAnatomy("radio-group", [
  "root",
  "item",
  "indicator",
  "hiddenInput",
] as const);

/** The name of a radio group part. */
export type RadioGroupPart = (typeof radioGroupAnatomy.parts)[number];
