import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { switchAnatomy, type SwitchPart } from "./switch.anatomy.js";

/** Every value of the switch `size` look prop. */
export const switchSizes = ["sm", "md"] as const;

/** A switch look size, written to `data-size`. */
export type SwitchSize = (typeof switchSizes)[number];

/** The look vocabulary of the switch: `size` on the root. */
export const switchLook = {
  size: {
    attr: "data-size",
    slot: "root",
    values: switchSizes,
    default: "md",
    description:
      "Look-only. Writes data-size on the root for the Tailwind recipe, which sizes the track and the thumb. Omit it for the md default. Not a machine prop.",
  },
} as const satisfies Record<string, LookContract<SwitchPart>>;

/**
 * Anatomy and look attrs for a switch root. Product sugar spreads them under the root's props.
 * Omitted props write no attribute.
 *
 * @example
 * ```ts
 * switchAttrs({ size: "sm" });
 * // { "data-scope": "switch", "data-slot": "root", "data-size": "sm" }
 * ```
 */
export const switchAttrs = /* @__PURE__ */ createPartAttrs(switchAnatomy.root, switchLook);
