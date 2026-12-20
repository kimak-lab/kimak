import { asProp, mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { progressAttrs, progressIndicatorAttrs, type ProgressSize } from "./progress-attrs.js";

/**
 * Props of {@link Progress}. Host attributes pass through to the root element. The bar renders
 * its own indicator and takes no slot content.
 *
 * The bar needs an accessible name: pass `aria-label`, or `aria-labelledby` that points at a
 * visible label. Pass `aria-valuetext` when a percentage is not the right wording.
 */
export interface ProgressProps {
  /**
   * How far the task has come, from 0 to `max`; a value outside that range is clamped to it.
   * `null`, omitted, or not a finite number means the task has no known end (indeterminate).
   */
  value?: number | null;
  /**
   * The value that means the task is complete. It must be a finite number greater than 0; any
   * other value makes the bar indeterminate.
   *
   * @default 100
   */
  max?: number;
  /**
   * The thickness of the bar, written as `data-size`. A `data-size` attribute passed directly
   * wins.
   *
   * @default "md"
   */
  size?: ProgressSize;
  /**
   * Host tag of the track, such as `as="section"`. The indicator is still rendered inside it.
   *
   * @default "div"
   */
  as?: string;
}

/**
 * A bar that shows how far a task has come, or that it is running without a known end. Renders
 * the `progressbar` root with its indicator inside. It is not interactive and renders no slot
 * content.
 *
 * @example
 * ```vue
 * <Progress :value="42" aria-label="Uploading photos" />
 * <Progress aria-label="Loading" />
 * ```
 */
export const Progress = defineComponent({
  name: "KimakProgress",
  inheritAttrs: false,
  props: {
    // Vue lets `null` through a `Number` prop and leaves an absent one `undefined`, so both
    // mean indeterminate in `progressAttrs()`.
    value: { type: Number as PropType<number | null | undefined>, default: undefined },
    max: Number,
    size: String as PropType<ProgressSize | undefined>,
    as: asProp(),
  },
  setup(props, { attrs }) {
    return (): VNode =>
      h(
        props.as ?? "div",
        // The attrs helper writes `--kimak-progress-value` as a `style` object; the merge keeps
        // a consumer's `style` (object or string) next to it.
        mergeProps(progressAttrs({ value: props.value, max: props.max, size: props.size }), attrs),
        [h("div", progressIndicatorAttrs())],
      );
  },
});
