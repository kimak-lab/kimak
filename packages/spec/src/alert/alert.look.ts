import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { alertAnatomy, type AlertPart } from "./alert.anatomy.js";

/** Every value of the alert `variant` look prop. */
export const alertVariants = ["default", "destructive"] as const;

/** An alert look variant, written to `data-variant`. */
export type AlertVariant = (typeof alertVariants)[number];

/** The look vocabulary of the alert: `variant` on the root. */
export const alertLook = {
  variant: {
    attr: "data-variant",
    slot: "root",
    values: alertVariants,
    default: "default",
    description:
      "The colors of the alert: the card colors, or the destructive color for an error. Omit it for the default look.",
  },
} as const satisfies Record<string, LookContract<AlertPart>>;

/**
 * Anatomy and look attrs for an alert root. An omitted `variant` writes no attribute; the
 * recipe's base rule is the default look. Add `role="status"` or `role="alert"` yourself when
 * the element is a live region.
 *
 * @example
 * ```tsx
 * <div {...alertAttrs({ variant: "destructive" })}>…</div>
 * ```
 */
export const alertAttrs = /* @__PURE__ */ createPartAttrs(alertAnatomy.root, alertLook);

/** Anatomy attrs for an alert icon. Add `aria-hidden="true"` yourself when you spread these. */
export const alertIconAttrs = /* @__PURE__ */ createPartAttrs(alertAnatomy.icon);

/** Anatomy attrs for an alert title. */
export const alertTitleAttrs = /* @__PURE__ */ createPartAttrs(alertAnatomy.title);

/** Anatomy attrs for an alert description. */
export const alertDescriptionAttrs = /* @__PURE__ */ createPartAttrs(alertAnatomy.description);
