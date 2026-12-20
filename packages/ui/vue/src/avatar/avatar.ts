import { mergeProps } from "@kimak/headless-vue";
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  type AvatarRootProps,
} from "@kimak/headless-vue/avatar";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { avatarAttrs, type AvatarSize } from "./avatar-attrs.js";

/** Props of {@link Avatar}: the headless root props plus the look prop `size`. */
export interface AvatarProps extends AvatarRootProps {
  /**
   * The width and height, written as `data-size`: 1.5rem at `sm`, 2rem at `md`, 2.5rem at `lg`.
   * A `data-size` attribute passed directly wins.
   *
   * @default "md"
   */
  size?: AvatarSize;
}

/**
 * A picture that stands for a person or a thing: the headless root with `size` written as a
 * data attribute. Put an `AvatarImage` and an `AvatarFallback` inside it. The fallback shows
 * while the image is loading or when it fails.
 *
 * The parts are also available as static members (`Avatar.Image`, `Avatar.Fallback`).
 *
 * @example
 * ```vue
 * <Avatar size="lg">
 *   <AvatarImage src="/jane.png" alt="Jane Doe" />
 *   <AvatarFallback>JD</AvatarFallback>
 * </Avatar>
 * ```
 */
export const Avatar = Object.assign(
  defineComponent({
    name: "KimakAvatar",
    inheritAttrs: false,
    props: {
      size: String as PropType<AvatarSize | undefined>,
    },
    setup(props, { slots, attrs }) {
      // The machine props (`id`, `ids`, `onStatusChange`) and the host tag travel in `attrs` and
      // are declared by `AvatarRoot`.
      return (): VNode =>
        h(AvatarRoot, mergeProps(avatarAttrs({ size: props.size }), attrs), slots);
    },
  }),
  {
    /** The headless root, without the look props. Same as `AvatarRoot`. */
    Root: AvatarRoot,
    /** The picture. Same as `AvatarImage`. */
    Image: AvatarImage,
    /** The fallback shown while the picture is not loaded. Same as `AvatarFallback`. */
    Fallback: AvatarFallback,
  },
);
