import type { AlertDialogEvents, AlertDialogProps as AlertDialogSpecProps } from "@kimak/spec";
import type { CommonProps } from "../types.js";

/**
 * Props of the alert dialog machine: the spec props, the event callbacks, and the core common
 * props. There is no `modal`: an alert dialog is always modal.
 */
export interface AlertDialogProps extends AlertDialogSpecProps, AlertDialogEvents, CommonProps {}
