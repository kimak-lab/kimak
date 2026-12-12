import { createPartAttrs } from "../look.js";
import { skeletonAnatomy } from "./skeleton.anatomy.js";

/** Anatomy attrs for a skeleton. Add `aria-hidden="true"` yourself when you spread these. */
export const skeletonAttrs = /* @__PURE__ */ createPartAttrs(skeletonAnatomy.root);
