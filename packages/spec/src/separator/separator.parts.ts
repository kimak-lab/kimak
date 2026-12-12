import type { PartContract } from "../types.js";
import type { SeparatorPart } from "./separator.anatomy.js";

/** The part contracts of the separator. */
export const separatorParts = {
  root: {
    slot: "root",
    tag: "div",
    // No static `role`: it is computed from `decorative` by `separatorAriaAttrs()`.
    description:
      'The line. It has role="none" while decorative, and role="separator" when it divides content that assistive technology should announce.',
    dataAttrs: [],
    ariaAttrs: ["aria-orientation"],
  },
} as const satisfies Record<SeparatorPart, PartContract<SeparatorPart>>;
