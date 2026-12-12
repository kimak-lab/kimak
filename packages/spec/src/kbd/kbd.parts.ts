import type { PartContract } from "../types.js";
import type { KbdPart } from "./kbd.anatomy.js";

/** The part contracts of the kbd. */
export const kbdParts = {
  root: {
    slot: "root",
    tag: "kbd",
    description: "One key, such as Ctrl, Enter, or K. It renders the native kbd element.",
    dataAttrs: [],
  },
  group: {
    slot: "group",
    tag: "kbd",
    description:
      "The keys of one shortcut, such as Ctrl and K. It is a kbd around the keys, which is how HTML marks up a key combination.",
    dataAttrs: [],
  },
} as const satisfies Record<KbdPart, PartContract<KbdPart>>;
