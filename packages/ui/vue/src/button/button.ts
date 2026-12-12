import { ButtonIndicator, ButtonRoot, mergeProps, type ButtonRootProps } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { buttonAttrs, type ButtonSize, type ButtonVariant } from "./button-attrs.js";

/** Props of {@link Button}: the headless root props plus the look props. */
export interface ButtonProps extends ButtonRootProps {
  /**
   * Look of the button, written to `data-variant`. A `data-variant` attribute
   * passed by the consumer wins.
   * @default "default"
   */
  variant?: ButtonVariant;
  /**
   * Size of the button, written to `data-size`. A `data-size` attribute passed
   * by the consumer wins.
   * @default "md"
   */
  size?: ButtonSize;
}

/**
 * A button with the Kimak look: `ButtonRoot` with a loading indicator after
 * its content, and `variant` / `size` written as data attributes for the
 * Tailwind plugin. The slot content is the accessible name.
 *
 * Also carries the headless parts as `Button.Root` and `Button.Indicator`
 * for a custom layout.
 *
 * @example
 * ```ts
 * h(Button, { variant: "outline", loading: saving.value, onPress: save }, () => "Save");
 * ```
 */
export const Button = Object.assign(
  defineComponent({
    name: "KimakButton",
    inheritAttrs: false,
    props: {
      variant: String as PropType<ButtonVariant | undefined>,
      size: String as PropType<ButtonSize | undefined>,
    },
    setup(props, { slots, attrs }) {
      return (): VNode =>
        h(
          ButtonRoot,
          mergeProps(buttonAttrs({ variant: props.variant, size: props.size }), attrs),
          () => [slots.default?.(), h(ButtonIndicator)],
        );
    },
  }),
  {
    Root: ButtonRoot,
    Indicator: ButtonIndicator,
  },
);
