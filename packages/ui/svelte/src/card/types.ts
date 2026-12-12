import type { HTMLAttributes } from "svelte/elements";
import type { CardSize } from "./card-attrs.js";

/** Props of a card part: the host element's attributes and `as`. */
export interface CardPartProps extends HTMLAttributes<HTMLElement> {
  /**
   * Host tag, such as `as="h2"` on a title or `as="section"` on the root.
   * @default "div"
   */
  as?: string;
}

/** Props of `Card`: the host element's attributes, `size`, and `as`. */
export interface CardProps extends CardPartProps {
  /**
   * The inner spacing, written as `data-size`. A `data-size` attribute passed
   * directly wins.
   * @default "md"
   */
  size?: CardSize;
}
