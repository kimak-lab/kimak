import { createDialogMachine, type DialogService } from "../dialog/dialog.machine.js";
import type { AlertDialogProps } from "./alert-dialog.types.js";

/** A running alert dialog machine. It is the dialog's: only `connect()` and `track()` differ. */
export type AlertDialogService = DialogService;

/**
 * Creates the alert dialog machine. It is the dialog machine, typed with the alert dialog's
 * props: it holds the open state and which optional parts are rendered, and `modal` is not one
 * of its props.
 *
 * @example
 * ```ts
 * const service = createAlertDialogMachine({ id: "delete", onOpenChange: console.log });
 * service.send({ type: "OPEN" });
 * ```
 */
export const createAlertDialogMachine: (props: AlertDialogProps) => AlertDialogService =
  createDialogMachine;
