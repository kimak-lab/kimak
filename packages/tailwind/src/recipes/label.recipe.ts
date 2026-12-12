// Styles Label: a small, medium-weight caption for a form control. Field's label part shares
// this look through `labelLook()`, so the two cannot drift.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { labelAnatomy } from "../../../spec/src/label/label.anatomy";
import type { CssInJs } from "../types";

/**
 * The look of a form label. Used by the Label recipe and by the Field recipe for its label
 * part, which must look the same as a standalone Label.
 */
export function labelLook(): CssInJs {
  return {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    margin: "0",
    fontSize: "0.875rem",
    lineHeight: "1",
    fontWeight: "500",
    userSelect: "none",
  };
}

/** The Label recipe. */
export function labelRecipe(): CssInJs {
  return {
    [labelAnatomy.root.selector]: labelLook(),
  };
}
