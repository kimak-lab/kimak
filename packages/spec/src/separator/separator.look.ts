import { createPartAttrs } from "../look.js";
import type { LookContract, Orientation } from "../types.js";
import { separatorAnatomy, type SeparatorPart } from "./separator.anatomy.js";
import type { SeparatorProps } from "./separator.types.js";

/** Every value of the separator `orientation` look prop. */
export const separatorOrientations = [
  "horizontal",
  "vertical",
] as const satisfies readonly Orientation[];

/** The axis a separator's line runs along, written to `data-orientation`. */
export type SeparatorOrientation = (typeof separatorOrientations)[number];

/** The look vocabulary of the separator: `orientation` on the root. */
export const separatorLook = {
  orientation: {
    attr: "data-orientation",
    slot: "root",
    values: separatorOrientations,
    default: "horizontal",
    reflectDefault: true,
    description:
      "The axis of the line: a full-width horizontal line or a full-height vertical one. Writes data-orientation, which the recipe selects on, so the default is written too. A separator that is not decorative also gets aria-orientation from it.",
  },
} as const satisfies Record<string, LookContract<SeparatorPart>>;

/**
 * Anatomy and look attrs for a separator root. `data-orientation` defaults to `horizontal`.
 * Spread `separatorAriaAttrs()` next to them for the role.
 */
export const separatorAttrs = /* @__PURE__ */ createPartAttrs(separatorAnatomy.root, separatorLook);

/** The input of {@link separatorAriaAttrs}: the separator's semantic props and its orientation. */
export interface SeparatorAriaInput extends SeparatorProps {
  /**
   * The axis of the line.
   * @default "horizontal"
   */
  orientation?: SeparatorOrientation | undefined;
}

/**
 * The ARIA attributes of a separator root: `role="none"` while decorative, or
 * `role="separator"` plus `aria-orientation="vertical"` when the line is vertical.
 */
export type SeparatorAriaAttrs =
  { role: "none" } | { role: "separator"; "aria-orientation"?: "vertical" };

/**
 * Computes the role and `aria-orientation` of a separator root from its props, so every
 * framework renders the same semantics. Spread the result after `separatorAttrs()`.
 *
 * - Decorative (the default): `role="none"`, so assistive technology skips the line.
 * - Not decorative: `role="separator"`. `aria-orientation` is written only when vertical,
 *   because horizontal is the implicit value of the separator role.
 *
 * @example
 * ```ts
 * separatorAriaAttrs(); // { role: "none" }
 * separatorAriaAttrs({ decorative: false, orientation: "vertical" });
 * // { role: "separator", "aria-orientation": "vertical" }
 * ```
 */
export function separatorAriaAttrs({
  orientation = "horizontal",
  decorative = true,
}: SeparatorAriaInput = {}): SeparatorAriaAttrs {
  if (decorative) return { role: "none" };
  return orientation === "vertical"
    ? { role: "separator", "aria-orientation": "vertical" }
    : { role: "separator" };
}
