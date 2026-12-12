import { createAnatomy } from "../anatomy.js";

export const popoverAnatomy = /* @__PURE__ */ createAnatomy("popover", [
  "trigger",
  "positioner",
  "content",
  "title",
  "description",
  "close",
] as const);

export type PopoverPart = (typeof popoverAnatomy.parts)[number];
