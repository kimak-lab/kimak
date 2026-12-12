import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the pagination: a `root` landmark around a `content` list of `item`s, each
 * holding a page `link`, the `previous` or `next` link, or an `ellipsis` for skipped pages.
 */
export const paginationAnatomy = /* @__PURE__ */ createAnatomy("pagination", [
  "root",
  "content",
  "item",
  "link",
  "previous",
  "next",
  "ellipsis",
] as const);

/** The name of a pagination part. */
export type PaginationPart = (typeof paginationAnatomy.parts)[number];
