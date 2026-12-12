import type { SwitchApi, SwitchService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The switch api with Svelte prop bags. */
export type SvelteSwitchApi = SwitchApi<SveltePropTypes>;

/** What `SwitchRoot` provides to its parts. */
export interface SwitchContextValue {
  /** Returns the current switch api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SvelteSwitchApi;
  /** The switch service. Plain object; `service.refs` holds the mounted part nodes. */
  service: SwitchService;
}

/** Reads and provides the context of the closest `SwitchRoot`. */
export const [useSwitchContext, provideSwitchContext] = createContext<SwitchContextValue>("Switch");

/**
 * Reads the switch api from inside `SwitchRoot` (`checked`, `disabled`, `readOnly`, `required`,
 * `invalid`, `setChecked`, `toggle`, and the part prop getters), for example to pick a thumb
 * icon per state. Returns a getter, so reads stay reactive inside `$derived` and markup.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getSwitch = useSwitch();
 * </script>
 *
 * {#if getSwitch().checked}<SunIcon />{:else}<MoonIcon />{/if}
 * ```
 */
export function useSwitch(): () => SvelteSwitchApi {
  return useSwitchContext().getApi;
}
