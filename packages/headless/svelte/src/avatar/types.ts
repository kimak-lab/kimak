import type { AvatarProps } from "@kimak/core";
import type { HTMLAttributes, HTMLImgAttributes } from "svelte/elements";
import type { PartProps } from "../types.js";

/**
 * Props of `AvatarRoot`: the avatar machine props (`id`, `ids`, `onStatusChange`), the `<span>`
 * attributes, `as`, and `ref`.
 */
export interface AvatarRootProps
  extends
    AvatarProps,
    Omit<HTMLAttributes<HTMLSpanElement>, keyof AvatarProps>,
    Pick<PartProps<HTMLSpanElement>, "as" | "ref"> {}

/**
 * Props of `AvatarImage`: the `<img>` attributes (`crossorigin`, `loading`, `onload`, …), a
 * required `alt`, `src`, `as`, and `ref`.
 */
export interface AvatarImageProps
  extends Omit<HTMLImgAttributes, "alt" | "src">, Pick<PartProps<HTMLImageElement>, "as" | "ref"> {
  /**
   * The accessible name of the avatar: the name of the person or thing, or `""` when the picture
   * is decoration because the name is written next to it. Read once the image has loaded.
   */
  alt: string;
  /**
   * The URL of the picture. Without it the part renders nothing and the fallback shows. A new
   * `src` starts loading again.
   */
  src?: string;
}

/** Props of `AvatarFallback`: `delayMs`, the `<span>` attributes, `as`, and `ref`. */
export interface AvatarFallbackProps extends PartProps<HTMLSpanElement> {
  /**
   * How long to wait, in milliseconds, before the fallback shows, so a picture that loads
   * quickly does not flash it. It does not apply once the image has failed.
   *
   * @default 0
   */
  delayMs?: number;
}
