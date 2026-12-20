"use client";

import { mergeProps } from "@kimak/headless-react";
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  type AvatarRootProps,
} from "@kimak/headless-react/avatar";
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
 * The parts are also available as static members (`Avatar.Image`, `Avatar.Fallback`) for client
 * components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Avatar size="lg">
 *   <AvatarImage src="/jane.png" alt="Jane Doe" />
 *   <AvatarFallback>JD</AvatarFallback>
 * </Avatar>
 * ```
 */
export function Avatar({ size, ...props }: AvatarProps) {
  return <AvatarRoot {...mergeProps(avatarAttrs({ size }), props)} />;
}

/** The headless root. Same as `AvatarRoot`. */
Avatar.Root = AvatarRoot;
/** The picture. Same as `AvatarImage`. */
Avatar.Image = AvatarImage;
/** The fallback shown while the picture is not loaded. Same as `AvatarFallback`. */
Avatar.Fallback = AvatarFallback;
