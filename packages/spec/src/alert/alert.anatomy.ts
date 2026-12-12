import { createAnatomy } from "../anatomy.js";

/** The anatomy of the alert: a `root` callout with an optional `icon`, a `title`, and a `description`. */
export const alertAnatomy = /* @__PURE__ */ createAnatomy("alert", [
  "root",
  "icon",
  "title",
  "description",
] as const);

/** The name of an alert part. */
export type AlertPart = (typeof alertAnatomy.parts)[number];
