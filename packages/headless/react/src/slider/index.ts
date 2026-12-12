import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "./slider.js";

export {
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
  useSlider,
  type SliderHiddenInputProps,
  type SliderRangeProps,
  type SliderRootProps,
  type SliderThumbProps,
  type SliderTrackProps,
} from "./slider.js";
export { sliderAnatomy } from "@kimak/spec";

/**
 * The slider parts as one namespace: `Slider.Root`, `Slider.Track`, `Slider.Range`,
 * `Slider.Thumb`. The root also renders the hidden inputs; pass their props through
 * `hiddenInputProps`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references that
 * Server Components can render too. The flat names (`SliderThumb`) are the same components.
 */
export const Slider = {
  Root: SliderRoot,
  Track: SliderTrack,
  Range: SliderRange,
  Thumb: SliderThumb,
};
