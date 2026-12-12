import { createPartAttrs } from "../look.js";
import type { LookContract, Orientation } from "../types.js";
import { fieldAnatomy, type FieldPart } from "./field.anatomy.js";

/** Every value of the field `orientation` look prop. */
export const fieldOrientations = [
  "vertical",
  "horizontal",
] as const satisfies readonly Orientation[];

/** How a field lays out its label and control, written to `data-orientation`. */
export type FieldOrientation = (typeof fieldOrientations)[number];

/** The look vocabulary of the field: `orientation` on the root. */
export const fieldLook = {
  orientation: {
    attr: "data-orientation",
    slot: "root",
    values: fieldOrientations,
    default: "vertical",
    reflectDefault: true,
    description:
      "Puts the label above the control (vertical) or beside it (horizontal, for a checkbox or a switch). Writes data-orientation, which the recipe selects on, so the default is written too.",
  },
} as const satisfies Record<string, LookContract<FieldPart>>;

/**
 * Anatomy and look attrs for a field root. `data-orientation` defaults to `vertical`. The field
 * root from the machine already carries the anatomy attrs; product sugar merges these for the
 * look prop.
 *
 * @example
 * ```ts
 * fieldAttrs({ orientation: "horizontal" });
 * // { "data-scope": "field", "data-slot": "root", "data-orientation": "horizontal" }
 * ```
 */
export const fieldAttrs = /* @__PURE__ */ createPartAttrs(fieldAnatomy.root, fieldLook);
