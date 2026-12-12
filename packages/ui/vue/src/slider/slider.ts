import {
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
  type SliderRangeProps,
  type SliderRootProps,
  type SliderThumbProps,
  type SliderTrackProps,
} from "@kimak/headless-vue/slider";
import { defineComponent, h, type PropType, type VNode } from "vue";

/** The props sugar passes to one thumb: every thumb prop except `index`, which it sets itself. */
export type SliderThumbOptions = Omit<SliderThumbProps, "index"> & Record<string, unknown>;

/**
 * Props of {@link Slider}: the headless root props, plus props for the track, range, and thumbs.
 * Other attributes go to the root `<div>`. Supports `v-model:value`.
 */
export interface SliderProps extends SliderRootProps {
  /**
   * Names every thumb. Written to each thumb `<span>`, not to the root, because the thumbs are
   * what a screen reader announces.
   */
  "aria-label"?: string;
  /** Names every thumb by reference to another element. Written to each thumb, like `aria-label`. */
  "aria-labelledby"?: string;
  /**
   * Props forwarded to every thumb `<span>`. Pass a function to give each thumb its own props,
   * such as a different `aria-label` per thumb of a range slider; it receives the thumb's index.
   */
  thumbProps?: SliderThumbOptions | ((index: number) => SliderThumbOptions);
  /** Props forwarded to the track `<div>`, such as a `class`. */
  trackProps?: SliderTrackProps & Record<string, unknown>;
  /** Props forwarded to the range `<div>`, such as a `class`. */
  rangeProps?: SliderRangeProps & Record<string, unknown>;
}

/**
 * A slider in one tag: the root with the track and the range inside, one thumb per value, and
 * the hidden native inputs that submit and reset with the form. `h(Slider, { defaultValue: [50] })`
 * is a complete slider; `defaultValue: [20, 80]` renders a range slider with two thumbs. Supports
 * `v-model:value`.
 *
 * The thumbs are what a screen reader names, so `aria-label` and `aria-labelledby` on `Slider`
 * name every thumb instead of the root. Give each thumb of a range slider its own name through
 * `thumbProps`. Inside a `Field` the `FieldLabel` names every thumb.
 *
 * The number of thumbs follows `value`, else `defaultValue`, else one. The default slot renders
 * after the thumbs, inside the root. `Slider.Root`, `Slider.Track`, `Slider.Range`, and
 * `Slider.Thumb` are the headless parts, for a custom layout.
 *
 * @example
 * ```ts
 * h(Slider, { "aria-label": "Volume", name: "volume", defaultValue: [50] });
 *
 * h(Slider, {
 *   name: "price",
 *   defaultValue: [20, 80],
 *   thumbProps: (index) => ({ "aria-label": index === 0 ? "Minimum price" : "Maximum price" }),
 * });
 * ```
 */
export const Slider = Object.assign(
  defineComponent({
    name: "KimakSlider",
    inheritAttrs: false,
    props: {
      // Declared here, not left to `SliderRoot`, because the number of thumbs follows them.
      value: Array as PropType<number[]>,
      defaultValue: Array as PropType<number[]>,
      // Vue camelizes `aria-label`, so both spellings reach these props.
      ariaLabel: String,
      ariaLabelledby: String,
      thumbProps: [Object, Function] as PropType<SliderProps["thumbProps"]>,
      trackProps: Object as PropType<SliderProps["trackProps"]>,
      rangeProps: Object as PropType<SliderProps["rangeProps"]>,
    },
    setup(props, { slots, attrs }) {
      // The other root props (`min`, `name`, `disabled`, …) and the `v-model:value` listener
      // travel in `attrs` and are declared by `SliderRoot`, which casts them.
      return (): VNode =>
        h(SliderRoot, { ...attrs, value: props.value, defaultValue: props.defaultValue }, () => {
          const count = (props.value ?? props.defaultValue ?? [0]).length;
          const thumbs: VNode[] = [];
          for (let index = 0; index < count; index += 1) {
            const own =
              typeof props.thumbProps === "function" ? props.thumbProps(index) : props.thumbProps;
            thumbs.push(
              h(SliderThumb, {
                key: index,
                "aria-label": props.ariaLabel,
                "aria-labelledby": props.ariaLabelledby,
                ...own,
                index,
              }),
            );
          }
          return [
            h(SliderTrack, props.trackProps ?? null, () =>
              h(SliderRange, props.rangeProps ?? null),
            ),
            ...thumbs,
            slots.default?.(),
          ];
        });
    },
  }),
  {
    /** The headless root, for a slider with a custom layout. Same as `SliderRoot`. */
    Root: SliderRoot,
    /** The headless track. Same as `SliderTrack`. */
    Track: SliderTrack,
    /** The headless range. Same as `SliderRange`. */
    Range: SliderRange,
    /** The headless thumb. Same as `SliderThumb`. */
    Thumb: SliderThumb,
  },
);
