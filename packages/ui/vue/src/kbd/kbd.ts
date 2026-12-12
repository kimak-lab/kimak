import { asProp, mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type VNode } from "vue";
import { kbdAttrs, kbdGroupAttrs } from "./kbd-attrs.js";

/** Props of {@link Kbd} and {@link KbdGroup}. Host attributes pass through to the element. */
export interface KbdProps {
  /**
   * Host tag, such as `as="abbr"` with `title` for a symbol.
   * @default "kbd"
   */
  as?: string;
}

/**
 * A keyboard key, shown as a keycap. Renders the native `<kbd>`.
 *
 * @example
 * ```vue
 * Press <Kbd>Esc</Kbd> to close.
 * ```
 */
export const Kbd = defineComponent({
  name: "KimakKbd",
  inheritAttrs: false,
  props: {
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode => h(props.as ?? "kbd", mergeProps(kbdAttrs(), attrs), slots.default?.());
  },
});

/**
 * The keys of one shortcut. Renders a `<kbd>` around the `Kbd` keys, which is
 * how HTML marks up a key combination.
 *
 * @example
 * ```vue
 * <KbdGroup><Kbd>Ctrl</Kbd>+<Kbd>K</Kbd></KbdGroup>
 * ```
 */
export const KbdGroup = defineComponent({
  name: "KimakKbdGroup",
  inheritAttrs: false,
  props: {
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode => h(props.as ?? "kbd", mergeProps(kbdGroupAttrs(), attrs), slots.default?.());
  },
});
