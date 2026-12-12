import type { PartContract } from "../types.js";
import type { TablePart } from "./table.anatomy.js";

/** The part contracts of the table. Every part is the native element, with its implicit role. */
export const tableParts = {
  root: {
    slot: "root",
    tag: "div",
    description:
      "The scroll container around the table. It scrolls the table horizontally when the table is wider than the space it has.",
    dataAttrs: [],
    props: {
      rootProps: {
        type: "object",
        description:
          'Attributes for the scroll container, such as `tabindex="0"`, `role="region"`, and a name, so that keyboard users can scroll a wide table in every browser.',
      },
    },
  },
  table: {
    slot: "table",
    tag: "table",
    description: "The native table. It takes the full width of the scroll container.",
    dataAttrs: [],
  },
  header: {
    slot: "header",
    tag: "thead",
    description: "The group of header rows. Its rows draw a border below them.",
    dataAttrs: [],
  },
  body: {
    slot: "body",
    tag: "tbody",
    description: "The group of data rows. The last row has no bottom border.",
    dataAttrs: [],
  },
  footer: {
    slot: "footer",
    tag: "tfoot",
    description: "The group of summary rows, such as totals, on a muted background.",
    dataAttrs: [],
  },
  row: {
    slot: "row",
    tag: "tr",
    description:
      "A row of header cells or data cells. It highlights on hover and while it is marked selected.",
    dataAttrs: ["data-selected"],
    props: {
      selected: {
        type: "boolean",
        description:
          "Marks the row as selected for styling and writes data-selected. It is not announced: put a checkbox in the row to convey the selection.",
        default: "false",
      },
    },
  },
  head: {
    slot: "head",
    tag: "th",
    description:
      "A header cell. Use it for column headers in the header row and for row headers in body rows.",
    dataAttrs: [],
  },
  cell: {
    slot: "cell",
    tag: "td",
    description: "A data cell.",
    dataAttrs: [],
  },
  caption: {
    slot: "caption",
    tag: "caption",
    description:
      "The title of the table. Assistive technology reads it as the table's name. The recipe shows it below the table.",
    dataAttrs: [],
  },
} as const satisfies Record<TablePart, PartContract<TablePart>>;
