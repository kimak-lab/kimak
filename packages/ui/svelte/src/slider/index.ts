import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "@kimak/headless-svelte/slider";
import SliderComponent from "./slider.svelte";

export { SliderRange, SliderRoot, SliderThumb, SliderTrack };

/**
 * A slider in one tag: the track, the range, one thumb per value, and the hidden inputs. Also
 * carries the headless parts as static members (`Slider.Root`, `Slider.Track`, `Slider.Range`,
 * `Slider.Thumb`), the same components as the flat names, for a custom layout.
 */
export const Slider = Object.assign(SliderComponent, {
  Root: SliderRoot,
  Track: SliderTrack,
  Range: SliderRange,
  Thumb: SliderThumb,
});

export { useSlider } from "@kimak/headless-svelte/slider";
export type {
  SliderHiddenInputProps,
  SliderRangeProps,
  SliderRootProps,
  SliderThumbProps,
  SliderTrackProps,
} from "@kimak/headless-svelte/slider";
export type { SliderProps, SliderThumbOptions } from "./slider.svelte";
