import type { TabsApi, TabsService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The tabs api with Svelte prop bags. */
export type SvelteTabsApi = TabsApi<SveltePropTypes>;

/** What `TabsRoot` provides to its parts. */
export interface TabsContextValue {
  /**
   * Returns the current tabs api. Reactive on every change of the tabs, focus moves included, but
   * only for the parts that read it: the root does not, and triggers and panels subscribe to their
   * own slice through `service`.
   */
  getApi: () => SvelteTabsApi;
  /**
   * The tabs service, a plain object with a non-reactive `getSnapshot()`; `service.refs` holds the
   * mounted list, trigger, and panel nodes.
   */
  service: TabsService;
}

/** Reads and provides the context of the closest `TabsRoot`. */
export const [useTabsContext, provideTabsContext] = createContext<TabsContextValue>("Tabs");

/**
 * Reads the tabs api from inside `TabsRoot` (`value`, `orientation`, `setValue`, and the part prop
 * getters). Returns a getter, so reads stay reactive inside `$derived` and markup; they re-run on
 * every change, focus moves included. Triggers and panels do not use it: they subscribe to their
 * own slice.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getTabs = useTabs();
 * </script>
 *
 * <output>{getTabs().value ?? "No tab selected"}</output>
 * ```
 */
export function useTabs(): () => SvelteTabsApi {
  return useTabsContext().getApi;
}
