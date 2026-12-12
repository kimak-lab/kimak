/**
 * Every live-region role an alert root accepts. An alert without a role is a static callout.
 */
export const alertRoles = ["alert", "status"] as const;

/** A live-region role of an alert root: `alert` (assertive) or `status` (polite). */
export type AlertRole = (typeof alertRoles)[number];

/**
 * The semantic props of the alert. Its look prop, `variant`, is in `alertLook`.
 */
export interface AlertProps {
  /**
   * Makes the alert a live region, so a screen reader announces it when it appears or changes.
   * Omit it for a callout that is part of the page from the start: it is read in place, like
   * any other content. Use `"status"` for a polite update, such as "Changes saved", and
   * `"alert"` only for an urgent message that must interrupt, such as a failed payment.
   */
  role?: AlertRole | undefined;
}
