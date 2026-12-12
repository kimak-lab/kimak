import { createAnatomy } from "../anatomy.js";

export const buttonGroupAnatomy = /* @__PURE__ */ createAnatomy("button-group", [
  "root",
  "separator",
  "text",
] as const);

export type ButtonGroupPart = (typeof buttonGroupAnatomy.parts)[number];
