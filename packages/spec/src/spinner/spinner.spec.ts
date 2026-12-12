import type { ComponentSpec } from "../types.js";
import { spinnerAria, spinnerKeyboard } from "./spinner.a11y.js";
import type { SpinnerPart } from "./spinner.anatomy.js";
import { spinnerParts } from "./spinner.parts.js";

/** The full contract of the spinner. */
export const spinnerSpec = {
  name: "spinner",
  kind: "look",
  description:
    "A decorative loading glyph. Look-only: it has no machine, and the animation is CSS from the Tailwind recipe.",
  parts: spinnerParts,
  props: {},
  events: {},
  keyboard: spinnerKeyboard,
  aria: spinnerAria,
} as const satisfies ComponentSpec<SpinnerPart, never, never>;
