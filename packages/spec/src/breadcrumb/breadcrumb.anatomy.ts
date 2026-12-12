import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the breadcrumb: a `root` landmark around an ordered `list` of `item`s, each
 * holding a `link` or the current `page`, with `separator`s between them and an `ellipsis` for
 * collapsed items.
 */
export const breadcrumbAnatomy = /* @__PURE__ */ createAnatomy("breadcrumb", [
  "root",
  "list",
  "item",
  "link",
  "page",
  "separator",
  "ellipsis",
] as const);

/** The name of a breadcrumb part. */
export type BreadcrumbPart = (typeof breadcrumbAnatomy.parts)[number];
