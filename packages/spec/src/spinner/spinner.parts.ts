import type { PartContract } from "../types.js";
import type { SpinnerPart } from "./spinner.anatomy.js";

/** The part contracts of the spinner. */
export const spinnerParts = {
  root: {
    slot: "root",
    tag: "span",
    description: "The animated glyph. Decorative: hidden from assistive technology.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<SpinnerPart, PartContract<SpinnerPart>>;
