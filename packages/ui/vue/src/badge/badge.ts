import { mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { badgeAttrs, type BadgeVariant } from "./badge-attrs.js";

/** Props of {@link Badge}. Host attributes pass through to the rendered element. */
export interface BadgeProps {
  /**
   * The colors, written to `data-variant`. A `data-variant` attribute passed
   * by the consumer wins.
   * @default "default"
   */
  variant?: BadgeVariant;
  /**
   * Host tag, such as `as="a"` with `href` for a link.
   * @default "span"
   */
  as?: string;
}

/**
 * A small label for a status, a category, or a count. Renders a `<span>`;
 * use `as="a"` or `as="button"` to make it a link or a button, which also
 * gets a hover style and a focus ring.
 *
 * @example
 * ```ts
 * h(Badge, { variant: "secondary" }, () => "Beta");
 * h(Badge, { as: "a", href: "/inbox" }, () => "3 unread");
 * ```
 */
export const Badge = defineComponent({
  name: "KimakBadge",
  inheritAttrs: false,
  props: {
    variant: String as PropType<BadgeVariant | undefined>,
    as: {
      type: String,
      default: "span",
    },
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(props.as, mergeProps(badgeAttrs({ variant: props.variant }), attrs), slots.default?.());
  },
});
