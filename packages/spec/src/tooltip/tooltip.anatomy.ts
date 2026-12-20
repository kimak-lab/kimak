import { createAnatomy } from "../anatomy.js";

/** The anatomy of the tooltip: the part names, their `data-slot` values, and their selectors. */
export const tooltipAnatomy = /* @__PURE__ */ createAnatomy("tooltip", [
  "trigger",
  "positioner",
  "content",
  "arrow",
] as const);

/** The name of a tooltip part. */
export type TooltipPart = (typeof tooltipAnatomy.parts)[number];
