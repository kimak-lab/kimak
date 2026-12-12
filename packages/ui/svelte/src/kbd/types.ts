import type { HTMLAttributes } from "svelte/elements";

/** Props of `Kbd` and `KbdGroup`: the host element's attributes and `as`. */
export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /**
   * Host tag, such as `as="abbr"` with `title` for a symbol.
   * @default "kbd"
   */
  as?: string;
}
