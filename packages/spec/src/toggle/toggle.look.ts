import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { toggleAnatomy, type TogglePart } from "./toggle.anatomy.js";

/** Every value of the toggle `variant` look prop. Toggle Group items share the list. */
export const toggleVariants = ["default", "outline"] as const;

/** A toggle look variant, written to `data-variant`. */
export type ToggleVariant = (typeof toggleVariants)[number];

/**
 * Every value of the toggle `size` look prop. The heights equal the Button sizes of the same
 * names. Toggle Group items share the list.
 */
export const toggleSizes = ["sm", "md", "lg"] as const;

/** A toggle look size, written to `data-size`. */
export type ToggleSize = (typeof toggleSizes)[number];

/** The look vocabulary of the toggle: `variant` and `size` on the root. */
export const toggleLook = {
  variant: {
    attr: "data-variant",
    slot: "root",
    values: toggleVariants,
    default: "default",
    description:
      "Look-only. Writes data-variant for the Tailwind recipe: default is transparent until pressed, outline adds a border. Not a machine prop.",
  },
  size: {
    attr: "data-size",
    slot: "root",
    values: toggleSizes,
    default: "md",
    description:
      "Look-only. Writes data-size for the Tailwind recipe; the heights match the Button sizes. Not a machine prop.",
  },
} as const satisfies Record<string, LookContract<TogglePart>>;

/**
 * Anatomy and look attrs for a toggle root. Spread them on a host `<button>`; omitted props
 * write no attribute and the recipe applies the defaults.
 *
 * @example
 * ```tsx
 * <button aria-pressed="true" data-state="on" {...toggleAttrs({ variant: "outline" })}>B</button>
 * ```
 */
export const toggleAttrs = /* @__PURE__ */ createPartAttrs(toggleAnatomy.root, toggleLook);
