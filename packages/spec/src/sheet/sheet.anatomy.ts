import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the sheet: the same parts as the dialog, under their own scope. There is no
 * `root` part: the root renders no element, so every part id is `<id>:<part>`.
 */
export const sheetAnatomy = /* @__PURE__ */ createAnatomy("sheet", [
  "trigger",
  "overlay",
  "content",
  "header",
  "title",
  "description",
  "footer",
  "close",
] as const);

/** The names of the sheet parts. */
export type SheetPart = (typeof sheetAnatomy.parts)[number];
