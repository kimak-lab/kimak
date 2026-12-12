import { createAnatomy } from "../anatomy.js";

/** The anatomy of the badge: one `root` part. */
export const badgeAnatomy = /* @__PURE__ */ createAnatomy("badge", ["root"] as const);

/** The name of a badge part. */
export type BadgePart = (typeof badgeAnatomy.parts)[number];
