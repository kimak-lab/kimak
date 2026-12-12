// Styles Spinner: a 1rem ring that turns with the shared `kimak-spin` keyframes.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { spinnerAnatomy } from "../../../spec/src/spinner/spinner.anatomy";
import { spinKeyframes, spinnerGlyph } from "../motion";
import type { CssInJs } from "../types";

/** The Spinner recipe. It carries the spin keyframes so it works without the Button recipe. */
export function spinnerRecipe(): CssInJs {
  const root = spinnerAnatomy.root.selector;
  return {
    ...spinKeyframes(),
    [root]: spinnerGlyph({ width: "1rem", height: "1rem" }),
  };
}
