import type { ComponentSpec } from "../types.js";
import { tableAria, tableKeyboard } from "./table.a11y.js";
import type { TablePart } from "./table.anatomy.js";
import { tableParts } from "./table.parts.js";

/** The full contract of the table. */
export const tableSpec = {
  name: "table",
  kind: "look",
  description:
    "A native table with a look, inside a container that scrolls it horizontally when it is too wide. Look-only: it has no machine, and no sorting or selection logic.",
  parts: tableParts,
  host: "table",
  props: {},
  events: {},
  keyboard: tableKeyboard,
  aria: tableAria,
} as const satisfies ComponentSpec<TablePart, never, never>;
