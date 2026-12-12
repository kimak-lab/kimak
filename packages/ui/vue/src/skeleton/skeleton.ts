import { asProp, mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type VNode } from "vue";
import { skeletonAttrs } from "./skeleton-attrs.js";

/** Props of {@link Skeleton}. Host attributes pass through to the rendered element. */
export interface SkeletonProps {
  /**
   * Host tag, such as `as="span"` inside a line of text.
   * @default "div"
   */
  as?: string;
}

/**
 * A placeholder in the shape of content that is still loading. Give it a size
 * with `width` and `height`. It is hidden from assistive technology: mark the
 * loading region with `aria-busy` and tell screen reader users it is loading
 * with text.
 *
 * @example
 * ```vue
 * <div aria-busy="true">
 *   <span class="sr-only">Loading profile…</span>
 *   <Skeleton class="h-4 w-48" />
 * </div>
 * ```
 */
export const Skeleton = defineComponent({
  name: "KimakSkeleton",
  inheritAttrs: false,
  props: {
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(skeletonAttrs(), { "aria-hidden": "true" }, attrs),
        slots.default?.(),
      );
  },
});
