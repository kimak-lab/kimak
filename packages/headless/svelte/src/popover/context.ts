import type { PopoverApi, PopoverService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The popover api with Svelte prop bags. */
export type SveltePopoverApi = PopoverApi<SveltePropTypes>;

/** What `PopoverRoot` provides to its parts. */
export interface PopoverContextValue {
  /** Returns the current popover api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SveltePopoverApi;
  /** The popover service. Plain object; `service.refs` holds the mounted part nodes. */
  service: PopoverService;
}

/** Reads and provides the context of the closest `PopoverRoot`. */
export const [usePopoverContext, providePopoverContext] =
  createContext<PopoverContextValue>("Popover");

/**
 * Reads the popover api from inside `PopoverRoot`, for example to close the
 * popover from custom content. Returns a getter, so reads stay reactive inside
 * `$derived` and markup.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getPopover = usePopover();
 * </script>
 *
 * <button type="button" onclick={() => getPopover().setOpen(false)}>Pick</button>
 * ```
 */
export function usePopover(): () => SveltePopoverApi {
  return usePopoverContext().getApi;
}
