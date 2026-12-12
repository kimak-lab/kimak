// Styles Toggle Group: the items take the Toggle look (`toggleLook()` and `toggleStates()` from
// the Toggle recipe) and are joined into one control along the group's orientation, the way
// Button Group joins buttons: no gap, square inner corners, and one border between outline items.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { toggleGroupAnatomy } from "../../../spec/src/toggle-group/toggle-group.anatomy";
import type { Orientation } from "../../../spec/src/types";
import { assertNever } from "../assert-never";
import { focusRing } from "../theme";
import type { CssInJs } from "../types";
import { toggleLook, toggleStates } from "./toggle.recipe";

/** The orientations the machine writes as `data-orientation` on the root and on every item. */
const orientations = ["horizontal", "vertical"] as const satisfies readonly Orientation[];

/**
 * The joins of one orientation, selected on the items' own `data-orientation`: square inner
 * corners, and no doubled border between outline items. Logical properties keep them right in
 * RTL.
 */
function itemJoins(item: string, orientation: Orientation): CssInJs {
  const joined = `${item}[data-orientation="${orientation}"]`;
  switch (orientation) {
    case "horizontal":
      return {
        [`${joined}:not(:first-child)`]: {
          borderStartStartRadius: "0",
          borderEndStartRadius: "0",
        },
        [`${joined}:not(:last-child)`]: {
          borderStartEndRadius: "0",
          borderEndEndRadius: "0",
        },
        [`${joined}[data-variant="outline"]:not(:first-child)`]: {
          borderInlineStartWidth: "0",
        },
      };
    case "vertical":
      return {
        [`${joined}:not(:first-child)`]: {
          borderStartStartRadius: "0",
          borderStartEndRadius: "0",
        },
        [`${joined}:not(:last-child)`]: {
          borderEndStartRadius: "0",
          borderEndEndRadius: "0",
        },
        [`${joined}[data-variant="outline"]:not(:first-child)`]: {
          borderBlockStartWidth: "0",
        },
      };
    default:
      return assertNever(orientation, "toggle group orientation");
  }
}

/** The Toggle Group recipe. */
export function toggleGroupRecipe(): CssInJs {
  const root = toggleGroupAnatomy.root.selector;
  const item = toggleGroupAnatomy.item.selector;

  const recipe: CssInJs = {
    [root]: {
      display: "flex",
      width: "fit-content",
      alignItems: "stretch",
    },
    [`${root}[data-orientation="vertical"]`]: {
      flexDirection: "column",
    },
    [item]: toggleLook(),
    ...toggleStates(item),
  };

  for (const orientation of orientations) {
    Object.assign(recipe, itemJoins(item, orientation));
  }

  // Last, after the variant rules that set the same properties. A focused item is lifted so its
  // ring is not covered by the next item.
  recipe[`${item}:focus-visible`] = { ...focusRing(), zIndex: "1" };

  return recipe;
}
