// Styles Button Group: joins its direct children into one control along the group's
// orientation, plus the separator and text segments.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { buttonGroupAnatomy } from "../../../spec/src/button-group/button-group.anatomy";
import {
  buttonGroupOrientations,
  type ButtonGroupOrientation,
} from "../../../spec/src/button-group/button-group.look";
import { assertNever } from "../assert-never";
import { tokens } from "../theme";
import type { CssInJs } from "../types";

/**
 * The rules of one orientation: the flex direction, and the joins that remove the inner
 * corners and the doubled border between neighbours. Logical properties keep the joins right in
 * RTL.
 */
function orientationLayout(group: string, orientation: ButtonGroupOrientation): CssInJs {
  const root = `${group}[data-orientation="${orientation}"]`;
  switch (orientation) {
    case "horizontal":
      return {
        [root]: {
          flexDirection: "row",
        },
        [`${root} > *:not(:first-child)`]: {
          borderStartStartRadius: "0",
          borderEndStartRadius: "0",
          borderInlineStartWidth: "0",
        },
        [`${root} > *:not(:last-child)`]: {
          borderStartEndRadius: "0",
          borderEndEndRadius: "0",
        },
      };
    case "vertical":
      return {
        [root]: {
          flexDirection: "column",
        },
        [`${root} > *:not(:first-child)`]: {
          borderStartStartRadius: "0",
          borderStartEndRadius: "0",
          borderBlockStartWidth: "0",
        },
        [`${root} > *:not(:last-child)`]: {
          borderEndStartRadius: "0",
          borderEndEndRadius: "0",
        },
      };
    default:
      return assertNever(orientation, "button group orientation");
  }
}

/** The thickness of a separator: a vertical divider is 1px wide, a horizontal one 1px high. */
function separatorThickness(orientation: ButtonGroupOrientation): CssInJs {
  switch (orientation) {
    case "horizontal":
      return { height: "1px" };
    case "vertical":
      return { width: "1px" };
    default:
      return assertNever(orientation, "button group orientation");
  }
}

/**
 * The Button Group recipe. It joins every direct child (Button, input, trigger, text, nested
 * group) into one control. Child combinators keep a wrapped button or a nested group from
 * inheriting the outer group's corners. Orientation rules come from the spec's
 * `buttonGroupOrientations`.
 */
export function buttonGroupRecipe(): CssInJs {
  const group = buttonGroupAnatomy.root.selector;
  const separator = buttonGroupAnatomy.separator.selector;
  const text = buttonGroupAnatomy.text.selector;

  const recipe: CssInJs = {
    [group]: {
      display: "flex",
      width: "fit-content",
      alignItems: "stretch",
    },
    // A focused child is lifted so its focus ring is not covered by the next child.
    [`${group} > *:focus-visible`]: {
      position: "relative",
      zIndex: "1",
    },
    [`${group} > input`]: {
      flex: "1 1 0%",
      minWidth: "0",
    },
    // Nested groups keep their own joins and sit apart from each other.
    [`${group}:has(> ${group})`]: {
      gap: "0.5rem",
    },
  };

  for (const orientation of buttonGroupOrientations) {
    Object.assign(recipe, orientationLayout(group, orientation));
  }

  recipe[separator] = {
    position: "relative",
    flexShrink: "0",
    alignSelf: "stretch",
    margin: "0",
    border: "0",
    backgroundColor: tokens.input,
  };
  for (const orientation of buttonGroupOrientations) {
    recipe[`${separator}[data-orientation="${orientation}"]`] = separatorThickness(orientation);
  }

  recipe[text] = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0 1rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: tokens.border,
    borderRadius: tokens.radiusMd,
    backgroundColor: tokens.muted,
    color: tokens.foreground,
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    fontWeight: "500",
    boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  };
  recipe[`${text} svg`] = {
    pointerEvents: "none",
    flexShrink: "0",
    width: "1rem",
    height: "1rem",
  };

  return recipe;
}
