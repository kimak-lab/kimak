import { trackDialog } from "../dialog/dialog.effects.js";
import type { SheetService } from "./sheet.machine.js";
import { sheetVariant } from "./sheet.variant.js";

/**
 * Behavior for an open sheet: the dialog's (dismissal, focus, and for a modal sheet the scroll
 * lock and the inert page).
 *
 * Call it once the content is mounted (a layout effect while open), and call the returned
 * cleanup when the sheet closes or unmounts.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * const stop = trackSheet(service);
 * // when the sheet closes
 * stop();
 * ```
 */
export function trackSheet(service: SheetService): () => void {
  return trackDialog(service, sheetVariant);
}
