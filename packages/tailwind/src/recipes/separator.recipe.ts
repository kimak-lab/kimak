// Styles Separator: a 1px line in the border color, full width when horizontal and full height
// when vertical.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { separatorAnatomy } from "../../../spec/src/separator/separator.anatomy";
import {
  separatorOrientations,
  type SeparatorOrientation,
} from "../../../spec/src/separator/separator.look";
import { assertNever } from "../assert-never";
import { tokens } from "../theme";
import type { CssInJs } from "../types";

/** The box of one orientation: 1px thick, as long as its container allows. */
function orientationBox(orientation: SeparatorOrientation): CssInJs {
  switch (orientation) {
    case "horizontal":
      return { width: "100%", height: "1px" };
    case "vertical":
      // `align-self: stretch` instead of `height: 100%`: a percentage height resolves to
      // nothing in a flex row without an explicit height, and stretch fills it either way.
      return { width: "1px", alignSelf: "stretch" };
    default:
      return assertNever(orientation, "separator orientation");
  }
}

/**
 * The Separator recipe. Orientation rules come from the spec's `separatorOrientations`. The
 * reset of `border` and `margin` lets the separator render as an `<hr>`.
 */
export function separatorRecipe(): CssInJs {
  const root = separatorAnatomy.root.selector;

  const recipe: CssInJs = {
    [root]: {
      flexShrink: "0",
      margin: "0",
      border: "0",
      backgroundColor: tokens.border,
    },
  };

  for (const orientation of separatorOrientations) {
    recipe[`${root}[data-orientation="${orientation}"]`] = orientationBox(orientation);
  }

  return recipe;
}
