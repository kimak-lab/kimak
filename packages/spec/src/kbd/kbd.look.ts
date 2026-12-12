import { createPartAttrs } from "../look.js";
import { kbdAnatomy } from "./kbd.anatomy.js";

/**
 * Anatomy attrs for a key.
 *
 * @example
 * ```tsx
 * <kbd {...kbdAttrs()}>Esc</kbd>
 * ```
 */
export const kbdAttrs = /* @__PURE__ */ createPartAttrs(kbdAnatomy.root);

/** Anatomy attrs for a group of keys that form one shortcut. */
export const kbdGroupAttrs = /* @__PURE__ */ createPartAttrs(kbdAnatomy.group);
