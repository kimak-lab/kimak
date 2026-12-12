import { createAnatomy } from "../anatomy.js";

/** The parts of a toggle: a single `<button>` with `aria-pressed`. */
export const toggleAnatomy = /* @__PURE__ */ createAnatomy("toggle", ["root"] as const);

/** The name of a toggle part. */
export type TogglePart = (typeof toggleAnatomy.parts)[number];
