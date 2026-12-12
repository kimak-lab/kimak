import { createAnatomy } from "../anatomy.js";

/** The parts of a toggle group: the `role="group"` container and its toggle-button items. */
export const toggleGroupAnatomy = /* @__PURE__ */ createAnatomy("toggle-group", [
  "root",
  "item",
] as const);

/** The name of a toggle group part. */
export type ToggleGroupPart = (typeof toggleGroupAnatomy.parts)[number];
