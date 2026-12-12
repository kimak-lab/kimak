import type { ComponentSpec } from "../types.js";
import { nativeSelectAria, nativeSelectKeyboard } from "./native-select.a11y.js";
import type { NativeSelectPart } from "./native-select.anatomy.js";
import { nativeSelectLook } from "./native-select.look.js";
import { nativeSelectParts } from "./native-select.parts.js";

/** The full contract of the native select. */
export const nativeSelectSpec = {
  name: "native-select",
  kind: "look",
  description:
    "A styled native select with a chevron. Look-only: it has no machine. Inside a Field it wires itself as the field's control, as Input does.",
  parts: nativeSelectParts,
  host: "select",
  props: {},
  events: {},
  keyboard: nativeSelectKeyboard,
  aria: nativeSelectAria,
  look: nativeSelectLook,
} as const satisfies ComponentSpec<NativeSelectPart, never, never>;
