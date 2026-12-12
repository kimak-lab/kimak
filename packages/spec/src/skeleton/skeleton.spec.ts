import type { ComponentSpec } from "../types.js";
import { skeletonAria, skeletonKeyboard } from "./skeleton.a11y.js";
import type { SkeletonPart } from "./skeleton.anatomy.js";
import { skeletonParts } from "./skeleton.parts.js";

/** The full contract of the skeleton. */
export const skeletonSpec = {
  name: "skeleton",
  kind: "look",
  description:
    "A placeholder in the shape of content that is still loading. Look-only: it has no machine, it is hidden from assistive technology, and its pulse is CSS from the Tailwind recipe.",
  parts: skeletonParts,
  props: {},
  events: {},
  keyboard: skeletonKeyboard,
  aria: skeletonAria,
} as const satisfies ComponentSpec<SkeletonPart, never, never>;
