import type { SheetApi } from "@kimak/core";
import { useDialog } from "../dialog/context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/**
 * Reads the sheet api from inside `SheetRoot` (`open`, `setOpen`, and the part prop getters).
 * Returns a getter, so reads stay reactive inside `$derived` and markup. Throws outside a root.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getSheet = useSheet();
 * </script>
 *
 * <button type="button" onclick={() => getSheet().setOpen(false)}>Apply</button>
 * ```
 */
export function useSheet(): () => SheetApi<SveltePropTypes> {
  // The sheet api is the dialog's, and the root already connected it under the sheet variant.
  return useDialog();
}
