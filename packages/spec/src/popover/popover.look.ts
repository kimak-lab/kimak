import { createPartAttrs } from "../look.js";
import { popoverAnatomy } from "./popover.anatomy.js";

/**
 * Anatomy attrs for popover content. Spread them on any element that should look like popover
 * content without the machine, such as a static card.
 */
export const popoverContentAttrs = /* @__PURE__ */ createPartAttrs(popoverAnatomy.content);
