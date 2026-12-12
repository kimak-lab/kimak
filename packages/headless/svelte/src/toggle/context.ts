import type { ToggleApi, ToggleService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The toggle api with Svelte prop bags. */
export type SvelteToggleApi = ToggleApi<SveltePropTypes>;

/** What `ToggleRoot` provides to its children. */
export interface ToggleContextValue {
  /** Returns the current toggle api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SvelteToggleApi;
  /** The toggle service. Plain object; `service.refs` holds the mounted root node. */
  service: ToggleService;
}

/** Reads and provides the context of the closest `ToggleRoot`. */
export const [useToggleContext, provideToggleContext] = createContext<ToggleContextValue>("Toggle");

/**
 * Reads the toggle api from inside `ToggleRoot` (`pressed`, `disabled`, `setPressed`, `toggle`,
 * and `getRootProps`), for example to pick an icon per state. Returns a getter, so reads stay
 * reactive inside `$derived` and markup.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getToggle = useToggle();
 * </script>
 *
 * {#if getToggle().pressed}<VolumeOffIcon />{:else}<VolumeIcon />{/if}
 * ```
 */
export function useToggle(): () => SvelteToggleApi {
  return useToggleContext().getApi;
}
