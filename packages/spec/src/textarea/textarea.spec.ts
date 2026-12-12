import type { ComponentSpec } from "../types.js";
import { textareaAria, textareaKeyboard } from "./textarea.a11y.js";
import type { TextareaPart } from "./textarea.anatomy.js";
import { textareaParts } from "./textarea.parts.js";

/** The full contract of the textarea. */
export const textareaSpec = {
  name: "textarea",
  kind: "look",
  description:
    "A native multi-line text input that grows with its content (CSS field-sizing). Look-only: it has no machine. Inside a Field it wires itself as the field's control.",
  parts: textareaParts,
  props: {},
  events: {},
  keyboard: textareaKeyboard,
  aria: textareaAria,
} as const satisfies ComponentSpec<TextareaPart, never, never>;
