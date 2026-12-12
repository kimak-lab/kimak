import { createAnatomy } from "../anatomy.js";

export const buttonAnatomy = /* @__PURE__ */ createAnatomy("button", [
  "root",
  "indicator",
] as const);

export type ButtonPart = (typeof buttonAnatomy.parts)[number];
