import type { PartContract } from "../types.js";
import type { BadgePart } from "./badge.anatomy.js";

/** The part contracts of the badge. */
export const badgeParts = {
  root: {
    slot: "root",
    tag: "span",
    description:
      "The label. It renders inline text with no role, or takes the role of the link or button it is rendered as.",
    dataAttrs: [],
  },
} as const satisfies Record<BadgePart, PartContract<BadgePart>>;
