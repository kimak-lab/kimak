import type { CheckboxApi, CheckboxService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The checkbox api with Svelte prop bags. */
export type SvelteCheckboxApi = CheckboxApi<SveltePropTypes>;

/** What `CheckboxRoot` provides to its parts. */
export interface CheckboxContextValue {
  /** Returns the current checkbox api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SvelteCheckboxApi;
  /** The checkbox service. Plain object; `service.refs` holds the mounted part nodes. */
  service: CheckboxService;
}

/** Reads and provides the context of the closest `CheckboxRoot`. */
export const [useCheckboxContext, provideCheckboxContext] =
  createContext<CheckboxContextValue>("Checkbox");

/**
 * Reads the checkbox api from inside `CheckboxRoot` (`checked`, `disabled`, `readOnly`,
 * `required`, `invalid`, `setChecked`, `toggle`, and the part prop getters), for example to pick
 * an icon per state. Returns a getter, so reads stay reactive inside `$derived` and markup.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getCheckbox = useCheckbox();
 * </script>
 *
 * {#if getCheckbox().checked === "indeterminate"}<MinusIcon />{:else}<CheckIcon />{/if}
 * ```
 */
export function useCheckbox(): () => SvelteCheckboxApi {
  return useCheckboxContext().getApi;
}
