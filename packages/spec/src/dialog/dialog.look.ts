import { createPartAttrs } from "../look.js";
import { dialogAnatomy } from "./dialog.anatomy.js";

/**
 * Anatomy attrs for dialog content. Spread them on any element that should look like dialog
 * content without the machine, such as a static preview of a dialog.
 */
export const dialogContentAttrs = /* @__PURE__ */ createPartAttrs(dialogAnatomy.content);
