import { createPartAttrs } from "../look.js";
import { textareaAnatomy } from "./textarea.anatomy.js";

/**
 * Anatomy attrs for a textarea. Spread them on any `<textarea>` that should look like a Kimak
 * textarea.
 *
 * @example
 * ```tsx
 * <textarea rows={4} {...textareaAttrs()} />
 * ```
 */
export const textareaAttrs = /* @__PURE__ */ createPartAttrs(textareaAnatomy.root);
