import type { ComponentSpec } from "../types.js";
import { kbdAria, kbdKeyboard } from "./kbd.a11y.js";
import type { KbdPart } from "./kbd.anatomy.js";
import { kbdParts } from "./kbd.parts.js";

/** The full contract of the kbd. */
export const kbdSpec = {
  name: "kbd",
  kind: "look",
  description:
    "A keyboard key, or the keys of one shortcut, shown as text. Look-only: it has no machine and renders the native kbd element.",
  parts: kbdParts,
  props: {},
  events: {},
  keyboard: kbdKeyboard,
  aria: kbdAria,
} as const satisfies ComponentSpec<KbdPart, never, never>;
