import { mergeProps } from "@kimak/headless-vue";
import { ToggleRoot, type ToggleRootProps } from "@kimak/headless-vue/toggle";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { toggleAttrs, type ToggleSize, type ToggleVariant } from "./toggle-attrs.js";

/**
 * Props of {@link Toggle}: the headless root props plus the look props. Supports
 * `v-model:pressed`.
 */
export interface ToggleProps extends ToggleRootProps {
  /**
   * The look, written as `data-variant`: `default` is transparent until pressed, `outline` adds
   * a border. A `data-variant` attribute passed directly wins.
   *
   * @default "default"
   */
  variant?: ToggleVariant;
  /**
   * The size, written as `data-size`; the heights match the Button sizes. A `data-size`
   * attribute passed directly wins.
   *
   * @default "md"
   */
  size?: ToggleSize;
}

/**
 * A two-state button with the default look: the headless root with `variant` and `size` written
 * as data attributes. Its slot content is the accessible name; give an icon-only toggle an
 * `aria-label`. Supports `v-model:pressed`. For an action that runs once per press, use a
 * `Button`.
 *
 * `Toggle.Root` is the headless part, for a toggle without the look props.
 *
 * @example
 * ```vue
 * <Toggle v-model:pressed="bold" aria-label="Bold" variant="outline"><BoldIcon /></Toggle>
 * ```
 */
export const Toggle = Object.assign(
  defineComponent({
    name: "KimakToggle",
    inheritAttrs: false,
    props: {
      variant: String as PropType<ToggleVariant | undefined>,
      size: String as PropType<ToggleSize | undefined>,
    },
    setup(props, { slots, attrs }) {
      // The root props (`pressed`, `disabled`, …) and the `v-model:pressed` listener travel in
      // `attrs` and are declared by `ToggleRoot`, which casts them.
      return (): VNode =>
        h(
          ToggleRoot,
          mergeProps(toggleAttrs({ variant: props.variant, size: props.size }), attrs),
          slots,
        );
    },
  }),
  {
    /** The headless root, without the look props. Same as `ToggleRoot`. */
    Root: ToggleRoot,
  },
);
