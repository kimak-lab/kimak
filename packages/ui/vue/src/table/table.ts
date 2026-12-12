import { mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  tableAttrs,
  tableBodyAttrs,
  tableCaptionAttrs,
  tableCellAttrs,
  tableFooterAttrs,
  tableHeadAttrs,
  tableHeaderAttrs,
  tableTableAttrs,
  tableRowAttrs,
} from "./table-attrs.js";

/** Props every table part accepts. Host attributes pass through to the rendered element. */
export interface TablePartProps {
  /** Host tag. Each part documents its default. */
  as?: string;
}

/** Props of {@link Table}. Host attributes, such as `class` or `aria-label`, go to the `<table>`. */
export interface TableProps extends TablePartProps {
  /**
   * Attributes of the scroll container `<div>` around the table. To let keyboard users scroll a
   * wide table in every browser, pass `{ tabindex: 0, role: "region", "aria-label": "…" }`.
   */
  rootProps?: Record<string, unknown>;
}

/** Props of {@link TableRow}. */
export interface TableRowProps extends TablePartProps {
  /**
   * Marks the row as selected for styling and writes `data-selected`. It is not announced:
   * put a checkbox in the row to convey the selection.
   * @default false
   */
  selected?: boolean;
}

/**
 * A native `<table>` inside a `<div>` that scrolls it horizontally when it is too wide. Other
 * attributes, such as `class` or `aria-label`, go to the `<table>`; `rootProps` reach the
 * container.
 *
 * @example
 * ```ts
 * h(Table, null, () => [
 *   h(TableCaption, null, () => "Recent invoices."),
 *   h(TableBody, null, () => h(TableRow, null, () => h(TableCell, null, () => "INV001"))),
 * ]);
 * ```
 */
export const Table = defineComponent({
  name: "KimakTable",
  inheritAttrs: false,
  props: {
    rootProps: Object as PropType<Record<string, unknown> | undefined>,
    as: { type: String, default: "table" },
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h("div", mergeProps(tableAttrs(), props.rootProps), [
        h(props.as, mergeProps(tableTableAttrs(), attrs), slots.default?.()),
      ]);
  },
});

/** Defines a table part that renders `tag` (or `as`) with the anatomy attrs of `attrs()`. */
function definePart(name: string, tag: string, attrs: () => Record<string, string>) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: { as: { type: String, default: tag } },
    setup(props, { slots, attrs: host }) {
      return (): VNode => h(props.as, mergeProps(attrs(), host), slots.default?.());
    },
  });
}

/** The group of header rows, a `<thead>`. */
export const TableHeader = definePart("KimakTableHeader", "thead", tableHeaderAttrs);

/** The group of data rows, a `<tbody>`. */
export const TableBody = definePart("KimakTableBody", "tbody", tableBodyAttrs);

/** The group of summary rows, such as totals, a `<tfoot>`. */
export const TableFooter = definePart("KimakTableFooter", "tfoot", tableFooterAttrs);

/** A row, a `<tr>`. It highlights on hover and while `selected`. */
export const TableRow = defineComponent({
  name: "KimakTableRow",
  inheritAttrs: false,
  props: {
    selected: { type: Boolean, default: false },
    as: { type: String, default: "tr" },
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        props.as,
        mergeProps(tableRowAttrs({ selected: props.selected }), attrs),
        slots.default?.(),
      );
  },
});

/** A header cell, a `<th>`. Pass `scope="row"` when it heads a body row. */
export const TableHead = definePart("KimakTableHead", "th", tableHeadAttrs);

/** A data cell, a `<td>`. */
export const TableCell = definePart("KimakTableCell", "td", tableCellAttrs);

/**
 * The title of the table, a `<caption>`. It names the table for assistive technology; the
 * recipe shows it below the table. Render it as the first child of `Table`.
 */
export const TableCaption = definePart("KimakTableCaption", "caption", tableCaptionAttrs);
