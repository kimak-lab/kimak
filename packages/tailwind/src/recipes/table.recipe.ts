// Styles Table: a full-width table in the small text size inside a horizontal scroll container,
// with a border under each row, a muted hover and selected background, a muted footer, and the
// caption below the table.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { tableAnatomy } from "../../../spec/src/table/table.anatomy";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The padding fix of a cell that holds a checkbox, as in shadcn/ui's data table. */
function checkboxCell(cell: string): CssInJs {
  return {
    [`${cell}:has([role="checkbox"])`]: {
      paddingInlineEnd: "0",
    },
    // Lines the box up with the text baseline of the other cells.
    [`${cell} > [role="checkbox"]`]: {
      transform: "translateY(2px)",
    },
  };
}

/** The Table recipe, close to shadcn/ui's table. */
export function tableRecipe(): CssInJs {
  const root = tableAnatomy.root.selector;
  const table = tableAnatomy.table.selector;
  const header = tableAnatomy.header.selector;
  const body = tableAnatomy.body.selector;
  const footer = tableAnatomy.footer.selector;
  const row = tableAnatomy.row.selector;
  const head = tableAnatomy.head.selector;
  const cell = tableAnatomy.cell.selector;
  const caption = tableAnatomy.caption.selector;
  const rowBorder = `1px solid ${tokens.border}`;

  return {
    [root]: {
      position: "relative",
      width: "100%",
      overflowX: "auto",
      outline: "none",
    },
    // A container you make focusable for keyboard scrolling (`tabindex="0"`) shows a ring.
    [`${root}:focus-visible`]: {
      ...focusRing(),
      borderRadius: tokens.radiusMd,
    },
    [table]: {
      width: "100%",
      captionSide: "bottom",
      borderCollapse: "collapse",
      textIndent: "0",
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
    },
    [`${header} ${row}`]: {
      borderBlockEnd: rowBorder,
    },
    [`${body} ${row}:last-child`]: {
      borderBlockEnd: "0",
    },
    [footer]: {
      borderBlockStart: rowBorder,
      backgroundColor: mix(tokens.muted, 50),
      fontWeight: "500",
    },
    [`${footer} > ${row}:last-child`]: {
      borderBlockEnd: "0",
    },
    [row]: {
      borderBlockEnd: rowBorder,
      transition: "background-color 150ms",
    },
    [`${row}:hover`]: {
      backgroundColor: mix(tokens.muted, 50),
    },
    [`${row}[data-selected]`]: {
      backgroundColor: tokens.muted,
    },
    [head]: {
      height: "2.5rem",
      paddingInline: "0.5rem",
      textAlign: "start",
      verticalAlign: "middle",
      whiteSpace: "nowrap",
      fontWeight: "500",
      color: tokens.foreground,
    },
    [cell]: {
      padding: "0.5rem",
      verticalAlign: "middle",
      whiteSpace: "nowrap",
    },
    ...checkboxCell(head),
    ...checkboxCell(cell),
    [caption]: {
      marginBlockStart: "1rem",
      color: tokens.mutedForeground,
      fontSize: "0.875rem",
    },
  };
}
