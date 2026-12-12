import type { ButtonProps } from "@kimak/core";
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
import type { PartProps, PartRef } from "../types.js";

/** Host tags `ButtonRoot` can render. `"a"` drops the native button attributes. */
export type ButtonAs = "button" | "a";

/** Props of `ButtonRoot`: the button machine props plus the host element's attributes. */
export interface ButtonRootProps
  extends
    ButtonProps,
    Omit<HTMLButtonAttributes, keyof ButtonProps>,
    Pick<HTMLAnchorAttributes, "href" | "target" | "rel" | "download"> {
  /**
   * Host tag. `"a"` composes the button behavior onto a link and omits the
   * native button attributes (`type`, `name`, `value`, `form`, `disabled`).
   * @default "button"
   */
  as?: ButtonAs;
  /** Receives the root node on mount and `null` on unmount. */
  ref?: PartRef;
}

/** Props of `ButtonIndicator`, the loading indicator slot inside the root. */
export type ButtonIndicatorProps = Omit<PartProps<HTMLSpanElement>, "as">;
