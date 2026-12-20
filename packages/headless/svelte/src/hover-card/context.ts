import type { HoverCardApi, HoverCardService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The hover card api with Svelte prop bags. */
export type SvelteHoverCardApi = HoverCardApi<SveltePropTypes>;

/** What `HoverCardRoot` provides to its parts. */
export interface HoverCardContextValue {
  /** Returns the current hover card api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SvelteHoverCardApi;
  /**
   * The hover card service, a plain object with a non-reactive `getSnapshot()`: the hover
   * handlers, and the document listeners of `trackHoverCard`, read it while they run, possibly
   * inside another component's effect. `service.refs` holds the mounted part nodes. Core keeps
   * the hover controller per service object, so `connect()` and `trackHoverCard` must receive
   * this one.
   */
  service: HoverCardService;
}

/** Reads and provides the context of the closest `HoverCardRoot`. */
export const [useHoverCardContext, provideHoverCardContext] =
  createContext<HoverCardContextValue>("HoverCard");

/**
 * Reads the hover card api from inside `HoverCardRoot` (`open`, `setOpen`, `side`, `align`, and
 * the part prop getters). Returns a getter, so reads stay reactive inside `$derived` and markup.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getHoverCard = useHoverCard();
 * </script>
 *
 * <span>{getHoverCard().open ? "Showing" : "Hidden"}</span>
 * ```
 */
export function useHoverCard(): () => SvelteHoverCardApi {
  return useHoverCardContext().getApi;
}
