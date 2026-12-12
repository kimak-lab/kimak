import type { PartContract } from "../types.js";
import type { SkeletonPart } from "./skeleton.anatomy.js";

/** The part contracts of the skeleton. */
export const skeletonParts = {
  root: {
    slot: "root",
    tag: "div",
    description:
      "A block in the shape of the content that is loading. Decorative: hidden from assistive technology.",
    dataAttrs: [],
    ariaAttrs: ["aria-hidden"],
  },
} as const satisfies Record<SkeletonPart, PartContract<SkeletonPart>>;
