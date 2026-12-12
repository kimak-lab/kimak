import { createAnatomy } from "../anatomy.js";

/** The anatomy of the separator: one `root` part. */
export const separatorAnatomy = /* @__PURE__ */ createAnatomy("separator", ["root"] as const);

/** The name of a separator part. */
export type SeparatorPart = (typeof separatorAnatomy.parts)[number];
