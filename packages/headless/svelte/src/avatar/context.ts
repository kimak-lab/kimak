import type { AvatarApi, AvatarService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The avatar api with Svelte prop bags. */
export type SvelteAvatarApi = AvatarApi<SveltePropTypes>;

/** What `AvatarRoot` provides to its parts. */
export interface AvatarContextValue {
  /** Returns the current avatar api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SvelteAvatarApi;
  /**
   * The avatar service, a plain object with a non-reactive `getSnapshot()`. The image and
   * fallback parts hand it to `trackAvatarImage` and `trackAvatarFallback`, and `service.refs`
   * holds the mounted `<img>` the first of them reads.
   */
  service: AvatarService;
}

/** Reads and provides the context of the closest `AvatarRoot`. */
export const [useAvatarContext, provideAvatarContext] = createContext<AvatarContextValue>("Avatar");

/**
 * Reads the avatar api from inside `AvatarRoot` (`status`, `isFallbackVisible`, and the part prop
 * getters), for example to show text that follows the status. Returns a getter, so reads stay
 * reactive inside `$derived` and markup.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getAvatar = useAvatar();
 * </script>
 *
 * <span class="sr-only">{getAvatar().status === "loaded" ? "Photo" : "No photo"}</span>
 * ```
 */
export function useAvatar(): () => SvelteAvatarApi {
  return useAvatarContext().getApi;
}
