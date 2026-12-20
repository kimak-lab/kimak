import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { avatarAnatomy, type AvatarPart } from "./avatar.anatomy.js";

/** Every value of the avatar `size` look prop. */
export const avatarSizes = ["sm", "md", "lg"] as const;

/** An avatar size, written to `data-size`. */
export type AvatarSize = (typeof avatarSizes)[number];

/** The look vocabulary of the avatar: `size` on the root. */
export const avatarLook = {
  size: {
    attr: "data-size",
    slot: "root",
    values: avatarSizes,
    default: "md",
    description:
      "The width and height of the avatar: 1.5rem at sm, 2rem at md, 2.5rem at lg. Writes data-size. Not a machine prop. Omit it for the default.",
  },
} as const satisfies Record<string, LookContract<AvatarPart>>;

/**
 * Anatomy and look attrs for an avatar root. Spread them on a host `<span>`; an omitted `size`
 * writes no attribute and the recipe's base rule is the `md` look.
 *
 * @example
 * ```tsx
 * <span data-state="idle" {...avatarAttrs({ size: "lg" })}>…</span>
 * ```
 */
export const avatarAttrs = /* @__PURE__ */ createPartAttrs(avatarAnatomy.root, avatarLook);
