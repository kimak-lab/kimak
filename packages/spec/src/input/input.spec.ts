import type { ComponentSpec } from "../types.js";
import { inputAria, inputKeyboard } from "./input.a11y.js";
import type { InputPart } from "./input.anatomy.js";
import { inputLook } from "./input.look.js";
import { inputParts } from "./input.parts.js";

/** The full contract of the input. */
export const inputSpec = {
  name: "input",
  kind: "look",
  description:
    "A native text input. Look-only: it has no machine. Inside a Field it wires itself as the field's control, so the field's label, description, error, and state reach it without a wrapper.",
  parts: inputParts,
  props: {},
  events: {},
  keyboard: inputKeyboard,
  aria: inputAria,
  look: inputLook,
} as const satisfies ComponentSpec<InputPart, never, never>;
