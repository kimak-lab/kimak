import type { KeyBinding } from "../types.js";
import type { TablePart } from "./table.anatomy.js";

/**
 * The table handles no keys. Tab moves through the links and controls inside it. A scroll
 * container that takes focus scrolls with the arrow keys, as every scroll container does.
 */
export const tableKeyboard = [] as const satisfies readonly KeyBinding<TablePart>[];

/** The ARIA rules of the table. */
export const tableAria = [
  "Every part is the native table element, so assistive technology announces rows, columns, and headers without extra roles.",
  "Name the table with TableCaption. Without a visible caption, pass aria-label or aria-labelledby to Table.",
  'Use TableHead for column headers in the header row. In a body row, use it for the first cell with scope="row" to make it a row header.',
  'The scroll container has no role and no tab stop by default, so a table that fits adds nothing to the tab order. Chrome and Firefox make a scroll container that overflows focusable on their own. To make it reachable in every browser, give it tabindex="0", role="region", and an aria-label or aria-labelledby through rootProps; the recipe shows a focus ring on it.',
  "A selected row carries data-selected for styling only. aria-selected is only valid in a grid, so convey the selection with a checkbox in the row.",
] as const;
