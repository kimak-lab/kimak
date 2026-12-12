import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the dialog. There is no `root` part: the root renders no element, so every part
 * id is `<id>:<part>`.
 */
export const dialogAnatomy = /* @__PURE__ */ createAnatomy("dialog", [
  "trigger",
  "overlay",
  "content",
  "header",
  "title",
  "description",
  "footer",
  "close",
] as const);

/** The names of the dialog parts. */
export type DialogPart = (typeof dialogAnatomy.parts)[number];
