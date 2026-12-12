import { createAnatomy } from "../anatomy.js";

export const spinnerAnatomy = /* @__PURE__ */ createAnatomy("spinner", ["root"] as const);

export type SpinnerPart = (typeof spinnerAnatomy.parts)[number];
