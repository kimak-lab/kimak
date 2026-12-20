import { connectAlertDialog, type AlertDialogApi } from "@kimak/core";
import { useDialogService } from "../dialog/context.js";
import { tracked } from "../use-machine.svelte.js";
import { normalizeProps, type SveltePropTypes } from "../normalize-props.js";

/** The alert dialog api with Svelte prop bags. */
export type SvelteAlertDialogApi = AlertDialogApi<SveltePropTypes>;

/**
 * Reads the alert dialog api from inside `AlertDialogRoot` (`open`, `setOpen`, and the part prop
 * getters, including `getCancelProps` and `getActionProps`). Returns a getter, so reads stay
 * reactive inside `$derived` and markup. Throws outside a root.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getAlertDialog = useAlertDialog();
 * </script>
 *
 * <output>{getAlertDialog().open ? "Waiting for an answer" : "Idle"}</output>
 * ```
 */
export function useAlertDialog(): () => SvelteAlertDialogApi {
  const service = useDialogService();
  // Read fresh on every call, and tracked, so the caller's `$derived` follows the dialog.
  return () => connectAlertDialog(tracked(service), normalizeProps);
}
