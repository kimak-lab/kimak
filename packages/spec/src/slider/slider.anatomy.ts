import { createAnatomy } from "../anatomy.js";

/**
 * The parts of a slider: the root that holds everything, the track and the range that fills it,
 * one `role="slider"` thumb per value, and one visually hidden native input per value that
 * carries it in a form.
 */
export const sliderAnatomy = /* @__PURE__ */ createAnatomy("slider", [
  "root",
  "track",
  "range",
  "thumb",
  "hiddenInput",
] as const);

/** The name of a slider part. */
export type SliderPart = (typeof sliderAnatomy.parts)[number];
