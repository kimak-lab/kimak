import type { AnatomyPartAttrs } from "../anatomy.js";
import { createPartAttrs } from "../look.js";
import { tableAnatomy } from "./table.anatomy.js";

/**
 * Anatomy attrs for the table's scroll container. Spread them on a `<div>` around a table
 * whose `<table>` carries {@link tableTableAttrs}.
 */
export const tableAttrs = /* @__PURE__ */ createPartAttrs(tableAnatomy.root);

/** Anatomy attrs for the native `<table>` inside the scroll container. */
export const tableTableAttrs = /* @__PURE__ */ createPartAttrs(tableAnatomy.table);

/** Anatomy attrs for the `<thead>`. */
export const tableHeaderAttrs = /* @__PURE__ */ createPartAttrs(tableAnatomy.header);

/** Anatomy attrs for the `<tbody>`. */
export const tableBodyAttrs = /* @__PURE__ */ createPartAttrs(tableAnatomy.body);

/** Anatomy attrs for the `<tfoot>`. */
export const tableFooterAttrs = /* @__PURE__ */ createPartAttrs(tableAnatomy.footer);

/** Anatomy attrs for a header cell, `<th>`. */
export const tableHeadAttrs = /* @__PURE__ */ createPartAttrs(tableAnatomy.head);

/** Anatomy attrs for a data cell, `<td>`. */
export const tableCellAttrs = /* @__PURE__ */ createPartAttrs(tableAnatomy.cell);

/** Anatomy attrs for the `<caption>`. */
export const tableCaptionAttrs = /* @__PURE__ */ createPartAttrs(tableAnatomy.caption);

/** The input of {@link tableRowAttrs}. */
export interface TableRowAttrsInput {
  /**
   * Marks the row as selected for styling. Writes `data-selected`.
   * @default false
   */
  selected?: boolean | undefined;
}

/** The output of {@link tableRowAttrs}: the anatomy attrs, plus `data-selected` while selected. */
export interface TableRowAttrs extends AnatomyPartAttrs {
  /** Present while the row is selected. */
  "data-selected"?: "";
}

/**
 * Anatomy attrs for a `<tr>`, with `data-selected` while `selected` is set. The attribute is
 * for styling only; convey the selection with a checkbox in the row.
 *
 * @example
 * ```tsx
 * <tr {...tableRowAttrs({ selected: true })}>…</tr>
 * ```
 */
export function tableRowAttrs({ selected = false }: TableRowAttrsInput = {}): TableRowAttrs {
  const attrs: TableRowAttrs = tableAnatomy.row.attrs();
  if (selected) attrs["data-selected"] = "";
  return attrs;
}
