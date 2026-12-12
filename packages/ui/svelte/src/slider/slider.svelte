<!--
  @component
  A slider in one tag: the root with the track and the range inside, one
  thumb per value, and the hidden native inputs that submit and reset with
  the form. `<Slider defaultValue={[50]} />` is a complete slider;
  `defaultValue={[20, 80]}` renders a range slider with two thumbs. Supports
  `bind:value` next to `onValueChange`.

  The thumbs are what a screen reader names, so `aria-label` and
  `aria-labelledby` on `Slider` name every thumb instead of the root. Give
  each thumb of a range slider its own name through `thumbProps`. Inside a
  `Field` the `FieldLabel` names every thumb.

  The number of thumbs follows `value`, else `defaultValue`, else one.
  `Slider.Root`, `Slider.Track`, `Slider.Range`, and `Slider.Thumb` are the
  headless parts, for a custom layout.

  ```svelte
  <Slider aria-label="Volume" name="volume" bind:value />

  <Slider
    name="price"
    defaultValue={[20, 80]}
    thumbProps={(index) => ({ "aria-label": index === 0 ? "Minimum price" : "Maximum price" })}
  />
  ```
-->
<script lang="ts">
  import {
    SliderRange,
    SliderRoot,
    SliderThumb,
    SliderTrack,
    type SliderRangeProps,
    type SliderRootProps,
    type SliderThumbProps,
    type SliderTrackProps,
  } from "@kimak/headless-svelte/slider";

  /** The props sugar passes to one thumb: every thumb prop except `index`, which it sets itself. */
  export type SliderThumbOptions = Omit<SliderThumbProps, "index">;

  /** Props of `Slider`: the headless root props, plus props for the track, range, and thumbs. */
  export interface SliderProps extends SliderRootProps {
    /**
     * Props forwarded to every thumb `<span>`. Pass a function to give each thumb its own props,
     * such as a different `aria-label` per thumb of a range slider; it receives the thumb's
     * index.
     */
    thumbProps?: SliderThumbOptions | ((index: number) => SliderThumbOptions);
    /** Props forwarded to the track `<div>`, such as a `class`. */
    trackProps?: Omit<SliderTrackProps, "children">;
    /** Props forwarded to the range `<div>`, such as a `class`. */
    rangeProps?: Omit<SliderRangeProps, "children">;
  }

  let {
    value = $bindable(),
    children,
    thumbProps,
    trackProps = {},
    rangeProps = {},
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...props
  }: SliderProps = $props();

  const indexes = $derived(
    Array.from({ length: (value ?? props.defaultValue ?? [0]).length }, (_, index) => index),
  );
  const getThumbProps = (index: number) =>
    typeof thumbProps === "function" ? thumbProps(index) : thumbProps;
</script>

<SliderRoot bind:value {...props}>
  <SliderTrack {...trackProps}>
    <SliderRange {...rangeProps} />
  </SliderTrack>
  {#each indexes as index (index)}
    <SliderThumb
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      {...getThumbProps(index)}
      {index}
    />
  {/each}
  {@render children?.()}
</SliderRoot>
