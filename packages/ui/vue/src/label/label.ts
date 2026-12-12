import { mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type VNode } from "vue";
import { labelAttrs } from "./label-attrs.js";

/** Props of {@link Label}. Other attributes (`for`) go to the `<label>`. */
export interface LabelProps {
  /**
   * Host tag, such as `as="span"` for a caption that labels nothing.
   * @default "label"
   */
  as?: string;
}

/**
 * A native `<label>` with the label look. Point it at a control with `for`, or wrap the control
 * in it. It is not wired to a field: inside a `Field`, use `FieldLabel`, which points at the
 * field's control and looks the same.
 *
 * @example
 * ```ts
 * h(Label, { for: "newsletter" }, () => "Subscribe to the newsletter");
 * ```
 */
export const Label = defineComponent({
  name: "KimakLabel",
  inheritAttrs: false,
  props: {
    as: {
      type: String,
      default: "label",
    },
  },
  setup(props, { slots, attrs }) {
    return (): VNode => h(props.as, mergeProps(labelAttrs(), attrs), slots.default?.());
  },
});
