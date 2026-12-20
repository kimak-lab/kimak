import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the alert dialog: the dialog's parts, with `close` replaced by `action` and
 * `cancel`. There is no `root` part: the root renders no element, so every part id is
 * `<id>:<part>`.
 */
export const alertDialogAnatomy = /* @__PURE__ */ createAnatomy("alert-dialog", [
  "trigger",
  "overlay",
  "content",
  "header",
  "title",
  "description",
  "footer",
  "action",
  "cancel",
] as const);

/** The names of the alert dialog parts. */
export type AlertDialogPart = (typeof alertDialogAnatomy.parts)[number];
