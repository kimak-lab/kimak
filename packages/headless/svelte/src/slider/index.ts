import SliderRange from "./range.svelte";
import SliderRoot from "./root.svelte";
import SliderThumb from "./thumb.svelte";
import SliderTrack from "./track.svelte";

export { SliderRange, SliderRoot, SliderThumb, SliderTrack };

/**
 * The slider parts as one namespace: `Slider.Root`, `Slider.Track`, `Slider.Range`,
 * `Slider.Thumb`. The root also renders the hidden inputs; pass their props through
 * `hiddenInputProps`.
 */
export const Slider = {
  Root: SliderRoot,
  Track: SliderTrack,
  Range: SliderRange,
  Thumb: SliderThumb,
};

export { useSlider } from "./context.js";
export type {
  SliderHiddenInputProps,
  SliderRangeProps,
  SliderRootProps,
  SliderThumbProps,
  SliderTrackProps,
} from "./types.js";
export { sliderAnatomy } from "@kimak/spec";
