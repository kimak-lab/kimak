import { createAnatomy } from "../anatomy.js";

/** The anatomy of the hover card: the part names, their `data-slot` values, and their selectors. */
export const hoverCardAnatomy = /* @__PURE__ */ createAnatomy("hover-card", [
  "trigger",
  "positioner",
  "content",
  "arrow",
] as const);

/** The name of a hover card part. */
export type HoverCardPart = (typeof hoverCardAnatomy.parts)[number];
