import { createAnatomy } from "../anatomy.js";

/**
 * The parts of a checkbox: the `role="checkbox"` button, the indicator inside it, and the
 * visually hidden native input that carries the form value.
 */
export const checkboxAnatomy = /* @__PURE__ */ createAnatomy("checkbox", [
  "root",
  "indicator",
  "hiddenInput",
] as const);

/** The name of a checkbox part. */
export type CheckboxPart = (typeof checkboxAnatomy.parts)[number];
