import { createAnatomy } from "../anatomy.js";

/**
 * The parts of tabs: the container, the `role="tablist"` list, the tab triggers, and the
 * `role="tabpanel"` content panels.
 */
export const tabsAnatomy = /* @__PURE__ */ createAnatomy("tabs", [
  "root",
  "list",
  "trigger",
  "content",
] as const);

/** The name of a tabs part. */
export type TabsPart = (typeof tabsAnatomy.parts)[number];
