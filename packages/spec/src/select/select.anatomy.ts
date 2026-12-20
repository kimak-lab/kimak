import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the select: the part names, their `data-slot` values, and their selectors.
 * There is no `root` part: the root renders no element, and the component `id` is the id of the
 * trigger, so a `<label for>` reaches the control. Every other part id is `<id>:<part>`.
 */
export const selectAnatomy = /* @__PURE__ */ createAnatomy("select", [
  "trigger",
  "value",
  "icon",
  "positioner",
  "content",
  "item",
  "item-text",
  "item-indicator",
  "group",
  "label",
  "separator",
  "hiddenInput",
] as const);

/** The name of a select part. */
export type SelectPart = (typeof selectAnatomy.parts)[number];
