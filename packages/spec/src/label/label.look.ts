import { createPartAttrs } from "../look.js";
import { labelAnatomy } from "./label.anatomy.js";

/**
 * Anatomy attrs for a label. Spread them on any `<label>` that should look like a Kimak label.
 *
 * @example
 * ```tsx
 * <label htmlFor="email" {...labelAttrs()}>Email</label>
 * ```
 */
export const labelAttrs = /* @__PURE__ */ createPartAttrs(labelAnatomy.root);
