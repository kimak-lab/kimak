import { createAnatomy } from "../anatomy.js";

/**
 * The parts of a switch: the `role="switch"` button, the thumb that slides inside it, and the
 * visually hidden native input that carries the form value.
 */
export const switchAnatomy = /* @__PURE__ */ createAnatomy("switch", [
  "root",
  "thumb",
  "hiddenInput",
] as const);

/** The name of a switch part. */
export type SwitchPart = (typeof switchAnatomy.parts)[number];
