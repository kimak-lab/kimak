import type { ButtonVariant } from "../button/button.look.js";
import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { badgeAnatomy, type BadgePart } from "./badge.anatomy.js";

/**
 * Every value of the badge `variant` look prop. Each one is a button variant of the same name,
 * so a badge and a button with the same variant share their colors.
 */
export const badgeVariants = [
  "default",
  "secondary",
  "outline",
  "destructive",
] as const satisfies readonly ButtonVariant[];

/** A badge look variant, written to `data-variant`. */
export type BadgeVariant = (typeof badgeVariants)[number];

/** The look vocabulary of the badge: `variant` on the root. */
export const badgeLook = {
  variant: {
    attr: "data-variant",
    slot: "root",
    values: badgeVariants,
    default: "default",
    description:
      "The colors of the badge, the same as the button variant of the same name. Writes data-variant. Omit it for the default look.",
  },
} as const satisfies Record<string, LookContract<BadgePart>>;

/**
 * Anatomy and look attrs for a badge root. Spread them on any element that should look like a
 * badge. An omitted `variant` writes no attribute; the recipe's base rule is the default look.
 *
 * @example
 * ```tsx
 * <a href="/inbox" {...badgeAttrs({ variant: "secondary" })}>3 unread</a>
 * ```
 */
export const badgeAttrs = /* @__PURE__ */ createPartAttrs(badgeAnatomy.root, badgeLook);
