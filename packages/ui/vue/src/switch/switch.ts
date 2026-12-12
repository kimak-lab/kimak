import { mergeProps } from "@kimak/headless-vue";
import {
  SwitchRoot,
  SwitchThumb,
  type SwitchRootProps,
  type SwitchThumbProps,
} from "@kimak/headless-vue/switch";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { switchAttrs, type SwitchSize } from "./switch-attrs.js";

/**
 * Props of {@link Switch}: the headless root props, the look props, and props for the thumb.
 * Other attributes go to the `<button>`. Supports `v-model:checked`.
 */
export interface SwitchProps extends SwitchRootProps {
  /**
   * The size of the track and the thumb, written as `data-size`. A `data-size` attribute passed
   * directly wins.
   *
   * @default "md"
   */
  size?: SwitchSize;
  /** Props forwarded to the thumb `<span>`, such as a `class` or its host tag (`as`). */
  thumbProps?: SwitchThumbProps & Record<string, unknown>;
}

/**
 * A switch in one tag: the `role="switch"` button with its thumb inside, and the hidden native
 * input that submits, resets, and validates with the form. Supports `v-model:checked`. Inside a
 * `Field` it is the field's control: the `FieldLabel` names it and the field's state reaches it.
 *
 * The default slot is the content of the thumb, such as an icon; leave it empty for a plain
 * round thumb. Use `useSwitch()` inside it to pick an icon per state.
 *
 * `Switch.Root` and `Switch.Thumb` are the headless parts, for a custom layout.
 *
 * @example
 * ```ts
 * h(Field, { orientation: "horizontal" }, () => [
 *   h(Switch, { name: "wifi", defaultChecked: true }),
 *   h(FieldLabel, null, () => "Wi-Fi"),
 * ]);
 * ```
 */
export const Switch = Object.assign(
  defineComponent({
    name: "KimakSwitch",
    inheritAttrs: false,
    props: {
      size: String as PropType<SwitchSize | undefined>,
      thumbProps: Object as PropType<SwitchProps["thumbProps"]>,
    },
    setup(props, { slots, attrs }) {
      // The root props (`checked`, `name`, `disabled`, …) and the `v-model:checked` listener
      // travel in `attrs` and are declared by `SwitchRoot`, which casts them.
      return (): VNode =>
        h(SwitchRoot, mergeProps(switchAttrs({ size: props.size }), attrs), () =>
          h(SwitchThumb, props.thumbProps ?? null, slots.default),
        );
    },
  }),
  {
    /** The headless root, for a switch with a custom layout. Same as `SwitchRoot`. */
    Root: SwitchRoot,
    /** The headless thumb. Same as `SwitchThumb`. */
    Thumb: SwitchThumb,
  },
);
