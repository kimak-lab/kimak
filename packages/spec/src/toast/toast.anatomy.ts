import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the toast. `viewport` is the region the `Toaster` renders once; every other
 * part belongs to one toast, with `root` as its element.
 */
export const toastAnatomy = /* @__PURE__ */ createAnatomy("toast", [
  "viewport",
  "root",
  "title",
  "description",
  "action",
  "close",
] as const);

/** The names of the toast parts. */
export type ToastPart = (typeof toastAnatomy.parts)[number];
