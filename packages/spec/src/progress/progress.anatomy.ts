import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the progress bar: a `root` track with an `indicator` inside it, the filled
 * part.
 */
export const progressAnatomy = /* @__PURE__ */ createAnatomy("progress", [
  "root",
  "indicator",
] as const);

/** The name of a progress part. */
export type ProgressPart = (typeof progressAnatomy.parts)[number];
