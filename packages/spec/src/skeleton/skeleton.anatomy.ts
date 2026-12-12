import { createAnatomy } from "../anatomy.js";

/** The anatomy of the skeleton: one `root` part. */
export const skeletonAnatomy = /* @__PURE__ */ createAnatomy("skeleton", ["root"] as const);

/** The name of a skeleton part. */
export type SkeletonPart = (typeof skeletonAnatomy.parts)[number];
