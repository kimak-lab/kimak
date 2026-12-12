import { mergeProps, optionalBoolean } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  separatorAriaAttrs,
  separatorAttrs,
  type SeparatorOrientation,
} from "./separator-attrs.js";

/** Props of {@link Separator}. Host attributes pass through to the rendered element. */
export interface SeparatorProps {
  /**
   * The axis of the line, written to `data-orientation`. Also sets
   * `aria-orientation` when the separator is not decorative.
   * @default "horizontal"
   */
  orientation?: SeparatorOrientation;
  /**
   * Hides the line from assistive technology (`role="none"`). Pass `false`
   * when it divides content into sections, to render `role="separator"`.
   * @default true
   */
  decorative?: boolean;
  /**
   * Host tag, such as `as="hr"` or `as="li"`.
   * @default "div"
   */
  as?: string;
}

/**
 * A horizontal or vertical line between content. Decorative by default; pass
 * `:decorative="false"` when screen readers should announce it as a
 * separator. It renders no slot content.
 *
 * @example
 * ```ts
 * h(Separator);
 * h(Separator, { orientation: "vertical", decorative: false });
 * ```
 */
export const Separator = defineComponent({
  name: "KimakSeparator",
  inheritAttrs: false,
  props: {
    orientation: String as PropType<SeparatorOrientation | undefined>,
    // Stays `undefined` when absent (Vue would cast it to `false`), so the
    // spec's `separatorAriaAttrs()` applies the one default, `true`.
    decorative: optionalBoolean,
    as: {
      type: String,
      default: "div",
    },
  },
  setup(props, { attrs }) {
    return (): VNode =>
      h(
        props.as,
        mergeProps(
          separatorAttrs({ orientation: props.orientation }),
          separatorAriaAttrs({ orientation: props.orientation, decorative: props.decorative }),
          attrs,
        ),
      );
  },
});
