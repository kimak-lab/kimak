import { createPartAttrs } from "../look.js";
import type { LookContract } from "../types.js";
import { sheetAnatomy, type SheetPart } from "./sheet.anatomy.js";

/** Every value of the sheet `side` look prop. */
export const sheetSides = ["top", "right", "bottom", "left"] as const;

/** The screen edge a sheet is attached to, written to `data-side`. */
export type SheetSide = (typeof sheetSides)[number];

/** The look vocabulary of the sheet: `side` on the content. */
export const sheetLook = {
  side: {
    attr: "data-side",
    slot: "content",
    values: sheetSides,
    default: "right",
    reflectDefault: true,
    description:
      "The screen edge the sheet is attached to, and the one it slides in from. The values are physical sides on purpose, because a sheet is tied to an edge of the screen: `right` stays on the right in right-to-left text. Writes data-side, which the recipe selects on, so the default is written too. Look-only, not a machine prop.",
  },
} as const satisfies Record<string, LookContract<SheetPart>>;

/**
 * Anatomy and look attrs for sheet content. `data-side` defaults to `right`. Spread them on any
 * element that should look like a sheet without the machine, such as a static preview.
 *
 * @example
 * ```tsx
 * <div {...sheetContentAttrs({ side: "left" })}>…</div>
 * ```
 */
export const sheetContentAttrs = /* @__PURE__ */ createPartAttrs(sheetAnatomy.content, sheetLook);
