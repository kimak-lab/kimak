import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the combobox: the part names, their `data-slot` values, and their selectors.
 * There is no `root` part: the root renders no element, and the component `id` is the id of the
 * input, so a `<label for>` reaches the control. Every other part id is `<id>:<part>`.
 */
export const comboboxAnatomy = /* @__PURE__ */ createAnatomy("combobox", [
  "control",
  "input",
  "trigger",
  "clear",
  "positioner",
  "content",
  "list",
  "item",
  "item-text",
  "item-indicator",
  "empty",
  "group",
  "label",
  "separator",
  "hiddenInput",
] as const);

/** The name of a combobox part. */
export type ComboboxPart = (typeof comboboxAnatomy.parts)[number];
