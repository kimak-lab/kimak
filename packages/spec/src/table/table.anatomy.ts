import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the table: a scroll container `root` around a native `table` with its
 * `header`, `body`, `footer`, `row`, `head`, `cell`, and `caption` elements.
 */
export const tableAnatomy = /* @__PURE__ */ createAnatomy("table", [
  "root",
  "table",
  "header",
  "body",
  "footer",
  "row",
  "head",
  "cell",
  "caption",
] as const);

/** The name of a table part. */
export type TablePart = (typeof tableAnatomy.parts)[number];
