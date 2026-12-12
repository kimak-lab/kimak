import type { ComponentSpec } from "../types.js";
import { separatorAria, separatorKeyboard } from "./separator.a11y.js";
import type { SeparatorPart } from "./separator.anatomy.js";
import { separatorLook } from "./separator.look.js";
import { separatorParts } from "./separator.parts.js";
import type { SeparatorProps } from "./separator.types.js";

/** The full contract of the separator. */
export const separatorSpec = {
  name: "separator",
  kind: "look",
  description:
    "A horizontal or vertical line between content. Look-only: it has no machine. It is decorative by default; when it is not, it is announced as a separator.",
  parts: separatorParts,
  props: {
    decorative: {
      type: "boolean",
      description:
        'Hides the line from assistive technology with role="none". Set it to false when the line divides content into sections, to render role="separator".',
      default: "true",
    },
  },
  events: {},
  keyboard: separatorKeyboard,
  aria: separatorAria,
  look: separatorLook,
} as const satisfies ComponentSpec<SeparatorPart, keyof SeparatorProps, never>;
