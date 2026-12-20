import type { TooltipApi, TooltipGroup, TooltipService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The tooltip api with Svelte prop bags. */
export type SvelteTooltipApi = TooltipApi<SveltePropTypes>;

/** What `TooltipRoot` provides to its parts. */
export interface TooltipContextValue {
  /** Returns the current tooltip api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SvelteTooltipApi;
  /**
   * The tooltip service, a plain object with a non-reactive `getSnapshot()`: the hover handlers
   * `connect()` returns read it while they run, possibly inside another component's effect.
   * `service.refs` holds the mounted part nodes.
   */
  service: TooltipService;
}

/** Reads and provides the context of the closest `TooltipRoot`. */
export const [useTooltipContext, provideTooltipContext] =
  createContext<TooltipContextValue>("Tooltip");

/**
 * The group of the closest `TooltipProvider`, as a getter so a tooltip follows the provider when
 * its options change and a new group replaces the old one. Private: the group is not part of the
 * consumer API. Without a provider the getter returns `undefined`.
 */
export const [useTooltipGroupContext, provideTooltipGroupContext] = createContext<
  () => TooltipGroup | undefined
>("TooltipGroup", { fallback: () => undefined });

/**
 * Reads the tooltip api from inside `TooltipRoot` (`open`, `instant`, `setOpen`, `side`,
 * `align`, and the part prop getters). Returns a getter, so reads stay reactive inside
 * `$derived` and markup.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getTooltip = useTooltip();
 * </script>
 *
 * <span>{getTooltip().open ? "Showing" : "Hidden"}</span>
 * ```
 */
export function useTooltip(): () => SvelteTooltipApi {
  return useTooltipContext().getApi;
}
