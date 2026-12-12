import type { HTMLAttributes } from "svelte/elements";
import type { AlertRole, AlertVariant } from "./alert-attrs.js";

/** Props of an alert part: the host element's attributes and `as`. */
export interface AlertPartProps extends HTMLAttributes<HTMLElement> {
  /**
   * Host tag, such as `as="h2"` on a title.
   * @default "div"
   */
  as?: string;
}

/**
 * Props of `Alert`: the host element's attributes, `variant`, a `role` limited
 * to the two live-region roles, and `as`.
 */
export interface AlertProps extends Omit<AlertPartProps, "role"> {
  /**
   * The colors, written as `data-variant`. A `data-variant` attribute passed
   * directly wins.
   * @default "default"
   */
  variant?: AlertVariant;
  /**
   * Makes the alert a live region that screen readers announce. Omit it for a
   * callout that is on the page from the start. Use `"status"` for a polite
   * update after a user action, and `"alert"` only for an urgent message that
   * must interrupt.
   */
  role?: AlertRole;
}
