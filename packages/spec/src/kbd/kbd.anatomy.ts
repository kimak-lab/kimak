import { createAnatomy } from "../anatomy.js";

/** The anatomy of the kbd: a `root` key and a `group` that joins the keys of one shortcut. */
export const kbdAnatomy = /* @__PURE__ */ createAnatomy("kbd", ["root", "group"] as const);

/** The name of a kbd part. */
export type KbdPart = (typeof kbdAnatomy.parts)[number];
