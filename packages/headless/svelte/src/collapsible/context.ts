import type { CollapsibleApi, CollapsibleService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The collapsible api with Svelte prop bags. */
export type SvelteCollapsibleApi = CollapsibleApi<SveltePropTypes>;

/** What `CollapsibleRoot` provides to its parts. */
export interface CollapsibleContextValue {
  /** Returns the current collapsible api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SvelteCollapsibleApi;
  /**
   * The collapsible service, a plain object with a non-reactive `getSnapshot()`; `service.refs` holds
   * the mounted content node that `trackCollapsibleContent` measures.
   */
  service: CollapsibleService;
}

/** Reads and provides the context of the closest `CollapsibleRoot`. */
export const [useCollapsibleContext, provideCollapsibleContext] =
  createContext<CollapsibleContextValue>("Collapsible");

/**
 * Reads the collapsible api from inside `CollapsibleRoot` (`open`, `disabled`, `setOpen`,
 * `toggle`, and the part prop getters), for example to show a label that follows the state.
 * Returns a getter, so reads stay reactive inside `$derived` and markup.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getCollapsible = useCollapsible();
 * </script>
 *
 * <span>{getCollapsible().open ? "Show less" : "Show more"}</span>
 * ```
 */
export function useCollapsible(): () => SvelteCollapsibleApi {
  return useCollapsibleContext().getApi;
}
