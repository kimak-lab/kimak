"use client";

import {
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
  type SliderRangeProps,
  type SliderRootProps,
  type SliderThumbProps,
  type SliderTrackProps,
} from "@kimak/headless-react/slider";

/** The props sugar passes to one thumb: every thumb prop except `index`, which it sets itself. */
export type SliderThumbOptions = Omit<SliderThumbProps, "index">;

/** Props of {@link Slider}: the headless root props, plus props for the track, range, and thumbs. */
export interface SliderProps extends SliderRootProps {
  /**
   * Props forwarded to every thumb `<span>`. Pass a function to give each thumb its own props,
   * such as a different `aria-label` per thumb of a range slider; it receives the thumb's index.
   */
  thumbProps?: SliderThumbOptions | ((index: number) => SliderThumbOptions);
  /** Props forwarded to the track `<div>`, such as a `className`. */
  trackProps?: Omit<SliderTrackProps, "children">;
  /** Props forwarded to the range `<div>`, such as a `className`. */
  rangeProps?: SliderRangeProps;
}

/**
 * A slider in one tag: the root with the track and the range inside, one thumb per value, and
 * the hidden native inputs that submit and reset with the form. `<Slider defaultValue={[50]} />`
 * is a complete slider; `defaultValue={[20, 80]}` renders a range slider with two thumbs.
 *
 * The thumbs are what a screen reader names, so `aria-label` and `aria-labelledby` on `Slider`
 * name every thumb instead of the root. Give each thumb of a range slider its own name through
 * `thumbProps`. Inside a `Field` the `FieldLabel` names every thumb.
 *
 * The number of thumbs follows `value`, else `defaultValue`, else one. `Slider.Root`,
 * `Slider.Track`, `Slider.Range`, and `Slider.Thumb` are the headless parts, for a custom layout.
 *
 * @example
 * ```tsx
 * <Slider aria-label="Volume" name="volume" defaultValue={[50]} />
 *
 * <Slider
 *   name="price"
 *   defaultValue={[20, 80]}
 *   thumbProps={(index) => ({ "aria-label": index === 0 ? "Minimum price" : "Maximum price" })}
 * />
 * ```
 */
export function Slider({
  children,
  thumbProps,
  trackProps,
  rangeProps,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SliderProps) {
  const count = (props.value ?? props.defaultValue ?? [0]).length;
  const thumbs = [];
  for (let index = 0; index < count; index += 1) {
    const own = typeof thumbProps === "function" ? thumbProps(index) : thumbProps;
    thumbs.push(
      <SliderThumb
        key={index}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        {...own}
        index={index}
      />,
    );
  }
  return (
    <SliderRoot {...props}>
      <SliderTrack {...trackProps}>
        <SliderRange {...rangeProps} />
      </SliderTrack>
      {thumbs}
      {children}
    </SliderRoot>
  );
}

/** The headless root, for a slider with a custom layout. Same as `SliderRoot`. */
Slider.Root = SliderRoot;
/** The headless track. Same as `SliderTrack`. */
Slider.Track = SliderTrack;
/** The headless range. Same as `SliderRange`. */
Slider.Range = SliderRange;
/** The headless thumb. Same as `SliderThumb`. */
Slider.Thumb = SliderThumb;
