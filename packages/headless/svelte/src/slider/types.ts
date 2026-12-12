import type { SliderProps, SliderThumbProps as CoreSliderThumbProps } from "@kimak/core";
import type { HTMLAttributes, HTMLInputAttributes } from "svelte/elements";
import type { PartProps, PartRef } from "../types.js";

/**
 * Props of one hidden input, passed through {@link SliderRootProps.hiddenInputProps}: the
 * `<input>` attributes, such as an `onchange` listener, and a `ref`. Its `type` and value belong
 * to the slider, so `type`, `value`, `defaultValue`, `min`, `max`, `step`, and the `bind:` forms
 * of them are not accepted.
 */
export interface SliderHiddenInputProps extends Omit<
  HTMLInputAttributes,
  "type" | "value" | "defaultValue" | "min" | "max" | "step" | "group" | "bind:value" | "bind:group"
> {
  /** Receives the hidden input on mount and `null` on unmount. */
  ref?: PartRef<HTMLInputElement>;
}

/**
 * Props of `SliderRoot`: the slider machine props (`value`, `defaultValue`, `onValueChange`,
 * `onValueCommit`, `min`, `max`, `step`, `largeStep`, `minStepsBetweenThumbs`, `orientation`,
 * `disabled`, `readOnly`, `invalid`, `name`, `form`, `getAriaValueText`, …), the `<div>`
 * attributes, `as`, `ref`, and `hiddenInputProps`. Supports `bind:value` next to
 * `onValueChange`. A bound array reaches the slider only as a new array: changing it in place
 * (`value.push(…)`) does nothing.
 */
export interface SliderRootProps
  extends
    SliderProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof SliderProps>,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {
  /**
   * Props for the hidden native inputs the root renders after its children, one per value, such
   * as an `onchange` listener. Pass a function to give each input its own props; it receives the
   * value's index. User changes reach their `change` listeners.
   */
  hiddenInputProps?: SliderHiddenInputProps | ((index: number) => SliderHiddenInputProps);
}

/** Props of `SliderTrack`, the box the thumbs move along: the `<div>` attributes, `as`, and `ref`. */
export type SliderTrackProps = PartProps<HTMLDivElement>;

/** Props of `SliderRange`, the filled part of the track: the `<div>` attributes, `as`, and `ref`. */
export type SliderRangeProps = PartProps<HTMLDivElement>;

/** Props of `SliderThumb`: `index`, the `<span>` attributes, `as`, and `ref`. */
export interface SliderThumbProps
  extends
    CoreSliderThumbProps,
    Omit<HTMLAttributes<HTMLSpanElement>, keyof CoreSliderThumbProps>,
    Pick<PartProps<HTMLSpanElement>, "as" | "ref"> {}
