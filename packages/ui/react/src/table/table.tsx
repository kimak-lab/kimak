import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import { createElement, type ComponentProps, type JSX } from "react";
import {
  tableAttrs,
  tableBodyAttrs,
  tableCaptionAttrs,
  tableCellAttrs,
  tableFooterAttrs,
  tableHeadAttrs,
  tableHeaderAttrs,
  tableRowAttrs,
  tableTableAttrs,
} from "./table-attrs.js";

/** Adds the `render` composition prop to the native attributes of `T`. */
type PartProps<T extends keyof JSX.IntrinsicElements> = ComponentProps<T> & {
  /** Replaces the default element. */
  render?: RenderProp;
};

/**
 * Props of {@link Table}: the native `<table>` attributes, `render`, and `rootProps` for the
 * scroll container around it.
 */
export interface TableProps extends PartProps<"table"> {
  /**
   * Attributes of the scroll container `<div>` around the table. To let keyboard users scroll a
   * wide table in every browser, pass `{ tabIndex: 0, role: "region", "aria-label": "…" }`.
   */
  rootProps?: Omit<ComponentProps<"div">, "children">;
}

/**
 * A native `<table>` inside a `<div>` that scrolls it horizontally when it is too wide. Other
 * attributes, such as `className` or `aria-label`, go to the `<table>`.
 *
 * @example
 * ```tsx
 * <Table>
 *   <TableCaption>Recent invoices.</TableCaption>
 *   <TableHeader>
 *     <TableRow>
 *       <TableHead>Invoice</TableHead>
 *     </TableRow>
 *   </TableHeader>
 *   <TableBody>
 *     <TableRow>
 *       <TableCell>INV001</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>
 * ```
 */
export function Table({ rootProps, render, ...props }: TableProps) {
  return createElement(
    "div",
    mergeProps(tableAttrs(), rootProps),
    renderElement({
      defaultTagName: "table",
      render,
      props: mergeProps(tableTableAttrs(), props),
    }),
  );
}

/** Props of {@link TableHeader}: the native `<thead>` attributes and `render`. */
export type TableHeaderProps = PartProps<"thead">;

/** The group of header rows, a `<thead>`. */
export function TableHeader({ render, ...props }: TableHeaderProps) {
  return renderElement({
    defaultTagName: "thead",
    render,
    props: mergeProps(tableHeaderAttrs(), props),
  });
}

/** Props of {@link TableBody}: the native `<tbody>` attributes and `render`. */
export type TableBodyProps = PartProps<"tbody">;

/** The group of data rows, a `<tbody>`. */
export function TableBody({ render, ...props }: TableBodyProps) {
  return renderElement({
    defaultTagName: "tbody",
    render,
    props: mergeProps(tableBodyAttrs(), props),
  });
}

/** Props of {@link TableFooter}: the native `<tfoot>` attributes and `render`. */
export type TableFooterProps = PartProps<"tfoot">;

/** The group of summary rows, such as totals, a `<tfoot>`. */
export function TableFooter({ render, ...props }: TableFooterProps) {
  return renderElement({
    defaultTagName: "tfoot",
    render,
    props: mergeProps(tableFooterAttrs(), props),
  });
}

/** Props of {@link TableRow}: the native `<tr>` attributes, `selected`, and `render`. */
export interface TableRowProps extends PartProps<"tr"> {
  /**
   * Marks the row as selected for styling and writes `data-selected`. It is not announced:
   * put a checkbox in the row to convey the selection.
   *
   * @default false
   */
  selected?: boolean;
}

/** A row, a `<tr>`. It highlights on hover and while `selected`. */
export function TableRow({ selected, render, ...props }: TableRowProps) {
  return renderElement({
    defaultTagName: "tr",
    render,
    props: mergeProps(tableRowAttrs({ selected }), props),
  });
}

/** Props of {@link TableHead}: the native `<th>` attributes and `render`. */
export type TableHeadProps = PartProps<"th">;

/**
 * A header cell, a `<th>`. Pass `scope="row"` when it heads a body row.
 */
export function TableHead({ render, ...props }: TableHeadProps) {
  return renderElement({
    defaultTagName: "th",
    render,
    props: mergeProps(tableHeadAttrs(), props),
  });
}

/** Props of {@link TableCell}: the native `<td>` attributes and `render`. */
export type TableCellProps = PartProps<"td">;

/** A data cell, a `<td>`. */
export function TableCell({ render, ...props }: TableCellProps) {
  return renderElement({
    defaultTagName: "td",
    render,
    props: mergeProps(tableCellAttrs(), props),
  });
}

/** Props of {@link TableCaption}: the native `<caption>` attributes and `render`. */
export type TableCaptionProps = PartProps<"caption">;

/**
 * The title of the table, a `<caption>`. It names the table for assistive technology; the
 * recipe shows it below the table. Render it as the first child of `Table`.
 */
export function TableCaption({ render, ...props }: TableCaptionProps) {
  return renderElement({
    defaultTagName: "caption",
    render,
    props: mergeProps(tableCaptionAttrs(), props),
  });
}
