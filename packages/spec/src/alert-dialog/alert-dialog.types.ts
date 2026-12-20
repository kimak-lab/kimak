import type { DialogProps } from "../dialog/dialog.types.js";
import type { AlertDialogPart } from "./alert-dialog.anatomy.js";

/**
 * Props of the alert dialog machine: the dialog props, except that `modal` does not exist (an
 * alert dialog is always modal) and a press outside does not close it unless asked.
 */
export interface AlertDialogProps extends Omit<
  DialogProps,
  "ids" | "modal" | "closeOnInteractOutside"
> {
  /** Overrides generated ids for individual parts. */
  ids?: Partial<Record<AlertDialogPart, string>>;
  /**
   * Close on a pointer down or a focus move outside the content and the trigger. An alert
   * dialog interrupts the user for a decision, so a stray press must not answer it.
   * @default false
   */
  closeOnInteractOutside?: boolean;
}

/** Event callback props of the alert dialog machine. */
export interface AlertDialogEvents {
  /** Fired when the alert dialog requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}
