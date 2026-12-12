import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { buttonAnatomy, type ButtonPart } from "./button.anatomy.js";

/** Every value of the button `variant` look prop. */
export const buttonVariants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const;

/** A button look variant, written to `data-variant`. */
export type ButtonVariant = (typeof buttonVariants)[number];

/** Every value of the button `size` look prop. `icon*` sizes are square. */
export const buttonSizes = [
  "xs",
  "sm",
  "md",
  "lg",
  "icon-xs",
  "icon-sm",
  "icon",
  "icon-lg",
] as const;

/** A button look size, written to `data-size`. */
export type ButtonSize = (typeof buttonSizes)[number];

/** The look vocabulary of the button: `variant` and `size` on the root. */
export const buttonLook = {
  variant: {
    attr: "data-variant",
    slot: "root",
    values: buttonVariants,
    default: "default",
    description:
      "Look-only. Writes data-variant for the Tailwind recipe. Omit it for the default look. Not a machine prop.",
  },
  size: {
    attr: "data-size",
    slot: "root",
    values: buttonSizes,
    default: "md",
    description:
      "Look-only. Writes data-size for the Tailwind recipe. Omit it for the md default. Not a machine prop.",
  },
} as const satisfies Record<string, LookContract<ButtonPart>>;

/**
 * Anatomy and look attrs for a button root. Spread them on a host `<button>`, or on an `<a>`
 * that should look like a button without the machine. Omitted props write no attribute.
 *
 * @example
 * ```tsx
 * <a href="/docs" {...buttonAttrs({ variant: "outline", size: "sm" })}>Docs</a>
 * ```
 */
export const buttonAttrs = /* @__PURE__ */ createPartAttrs(buttonAnatomy.root, buttonLook);
