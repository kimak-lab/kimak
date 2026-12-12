import { mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type VNode } from "vue";
import { spinnerAttrs } from "./spinner-attrs.js";

/**
 * A decorative loading spinner (`<span aria-hidden="true">`). The Tailwind
 * plugin draws it; announce the busy state on the control it belongs to, for
 * example with `Button`'s `loading`.
 */
export const Spinner = defineComponent({
  name: "KimakSpinner",
  inheritAttrs: false,
  setup(_props, { slots, attrs }) {
    return (): VNode =>
      h("span", mergeProps(spinnerAttrs(), { "aria-hidden": true }, attrs), slots.default?.());
  },
});
