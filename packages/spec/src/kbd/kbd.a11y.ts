import type { KeyBinding } from "../types.js";
import type { KbdPart } from "./kbd.anatomy.js";

/** A kbd shows a key; it is not focusable and handles no keys. */
export const kbdKeyboard = [] as const satisfies readonly KeyBinding<KbdPart>[];

/** The ARIA rules of the kbd. */
export const kbdAria = [
  "The root is the native kbd element with no role. Screen readers read its text inline with the sentence around it.",
  'A symbol such as ⌘ or ⇧ may be read as nothing or as an odd name. Add a visually hidden name next to it, for example "Command", and hide the symbol with aria-hidden="true". Do not use aria-label: it is not supported on an element without a role.',
  "The group is a kbd around the keys of one shortcut, so the combination reads as one input. Put a visible + between keys pressed together, or then between keys pressed in sequence, so the text says how to press them.",
  "Showing a shortcut does not make it work. Register the shortcut yourself, and use aria-keyshortcuts on the control it triggers.",
] as const;
