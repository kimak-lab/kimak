import type { FieldControlLinkAttrs, SliderApi, SliderService } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The slider api with Svelte prop bags. */
export type SvelteSliderApi = SliderApi<SveltePropTypes>;

/** What `SliderRoot` provides to its parts. */
export interface SliderContextValue {
  /**
   * Returns the current slider api. Reactive on every change of the slider, each pointer move
   * included: the thumbs and the track do not read it, they subscribe to their own slice
   * through `service`.
   */
  getApi: () => SvelteSliderApi;
  /**
   * The slider service, a plain object with a non-reactive `getSnapshot()`; `service.refs` holds the
   * mounted root, track, thumb, and hidden input nodes.
   */
  service: SliderService;
  /**
   * The field's `aria-labelledby` and `aria-describedby`, which every thumb carries because the
   * root is not labelable. A getter, so a change in the field reaches the thumbs.
   */
  getFieldAttrs: () => FieldControlLinkAttrs;
}

/** Reads and provides the context of the closest `SliderRoot`. */
export const [useSliderContext, provideSliderContext] = createContext<SliderContextValue>("Slider");

/**
 * Reads the slider api from inside `SliderRoot` (`value`, `min`, `max`, `step`, `orientation`,
 * `disabled`, `readOnly`, `invalid`, `dragging`, `setValue`, `getValuePercent`, and the part prop
 * getters). Returns a getter, so reads stay reactive inside `$derived` and markup; they re-run on
 * every change, each pointer move included. Thumbs do not use it: they subscribe to their own
 * slice.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getSlider = useSlider();
 * </script>
 *
 * <output>{getSlider().value.join(" – ")}</output>
 * ```
 */
export function useSlider(): () => SvelteSliderApi {
  return useSliderContext().getApi;
}
