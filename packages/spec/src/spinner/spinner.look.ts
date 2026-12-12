import { createPartAttrs } from "../look.js";
import { spinnerAnatomy } from "./spinner.anatomy.js";

/** Anatomy attrs for a spinner. Add `aria-hidden="true"` yourself when you spread these. */
export const spinnerAttrs = /* @__PURE__ */ createPartAttrs(spinnerAnatomy.root);
