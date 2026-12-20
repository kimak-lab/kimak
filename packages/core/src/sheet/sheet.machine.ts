import { createDialogMachine, type DialogService } from "../dialog/dialog.machine.js";
import type { SheetProps } from "./sheet.types.js";

/** A running sheet machine. It is the dialog's: only `connect()` and `track()` differ. */
export type SheetService = DialogService;

/**
 * Creates the sheet machine. It is the dialog machine, typed with the sheet's props.
 *
 * @example
 * ```ts
 * const service = createSheetMachine({ id: "filters", onOpenChange: console.log });
 * service.send({ type: "OPEN" });
 * ```
 */
export const createSheetMachine: (props: SheetProps) => SheetService = createDialogMachine;
