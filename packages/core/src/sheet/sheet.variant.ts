import { sheetAnatomy } from "@kimak/spec";
import type { DialogVariant } from "../dialog/dialog.variant.js";

/**
 * What the sheet changes about the dialog: its own `data-scope`. It keeps the dialog's role and
 * defaults. The edge the sheet slides in from (`data-side`) is look, so it is written by the
 * sugar and never by the machine.
 */
export const sheetVariant: DialogVariant = {
  anatomy: sheetAnatomy,
  role: "dialog",
};
