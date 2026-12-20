import { trackDialog } from "../dialog/dialog.effects.js";
import type { AlertDialogService } from "./alert-dialog.machine.js";
import { alertDialogVariant } from "./alert-dialog.variant.js";

/**
 * Behavior for an open alert dialog: the dialog's (a modal dismissable layer, a focus scope, the
 * scroll lock, and the inert page), with focus starting on the cancel button and a press outside
 * leaving it open. Escape closes it.
 *
 * Call it once the content is mounted (a layout effect while open), and call the returned
 * cleanup when the alert dialog closes or unmounts.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * const stop = trackAlertDialog(service);
 * // when the alert dialog closes
 * stop();
 * ```
 */
export function trackAlertDialog(service: AlertDialogService): () => void {
  return trackDialog(service, alertDialogVariant);
}
