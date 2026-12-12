import { createAnatomy } from "../anatomy.js";

/**
 * The parts of a field: the wrapper, the label, the form control, its two messages, and the
 * optional column that groups the label and the messages beside a control.
 */
export const fieldAnatomy = /* @__PURE__ */ createAnatomy("field", [
  "root",
  "label",
  "control",
  "description",
  "error",
  "content",
] as const);

/** The name of a field part. */
export type FieldPart = (typeof fieldAnatomy.parts)[number];
