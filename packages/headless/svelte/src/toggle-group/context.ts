import type { ToggleGroupApi, ToggleGroupService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The toggle group api with Svelte prop bags. */
export type SvelteToggleGroupApi = ToggleGroupApi<SveltePropTypes>;

/** What `ToggleGroupRoot` provides to its items. */
export interface ToggleGroupContextValue {
  /**
   * Returns the current toggle group api. Reactive on every change of the group, focus moves
   * included: items do not read it, they subscribe to their own slice through `service`.
   */
  getApi: () => SvelteToggleGroupApi;
  /**
   * The toggle group service, a plain object with a non-reactive `getSnapshot()`; `service.refs`
   * holds the mounted root and item nodes.
   */
  service: ToggleGroupService;
}

/** Reads and provides the context of the closest `ToggleGroupRoot`. */
export const [useToggleGroupContext, provideToggleGroupContext] =
  createContext<ToggleGroupContextValue>("ToggleGroup");

/**
 * Reads the toggle group api from inside `ToggleGroupRoot` (`value`, `multiple`, `disabled`,
 * `orientation`, `setValue`, `toggle`, and the part prop getters). Returns a getter, so reads
 * stay reactive inside `$derived` and markup; they re-run on every change, focus moves included.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getToggleGroup = useToggleGroup();
 * </script>
 *
 * <output>{getToggleGroup().value.join(", ") || "None"}</output>
 * ```
 */
export function useToggleGroup(): () => SvelteToggleGroupApi {
  return useToggleGroupContext().getApi;
}
