import { alertDialogAnatomy } from "@kimak/spec";
import type { DialogVariant } from "../dialog/dialog.variant.js";

/**
 * What the alert dialog changes about the dialog: its own `data-scope`, `role="alertdialog"`,
 * a press outside that does not close it, and focus that starts on the cancel button.
 *
 * The dialog's `close` part is the alert dialog's `cancel` part, so `connectDialog()` under this
 * variant already emits the cancel button's attributes and closing behavior. The alert dialog is
 * always modal, which is also the dialog's default: the spec has no `modal` prop to turn it off.
 */
export const alertDialogVariant: DialogVariant = {
  anatomy: { ...alertDialogAnatomy, close: alertDialogAnatomy.cancel },
  role: "alertdialog",
  defaults: { modal: true, closeOnInteractOutside: false },
  // The least destructive action takes focus, so Enter right after opening does not confirm.
  getInitialFocus: (service) => service.refs.cancel,
};
