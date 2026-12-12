// Styles Badge: a compact pill in the Button variant colors, its icons, and the hover and focus
// of a badge rendered as a link or a button.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { badgeAnatomy } from "../../../spec/src/badge/badge.anatomy";
import { badgeVariants, type BadgeVariant } from "../../../spec/src/badge/badge.look";
import { assertNever } from "../assert-never";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The colors of one variant. They match the Button variant of the same name. */
function variantLook(variant: BadgeVariant): CssInJs {
  switch (variant) {
    case "default":
      return {
        backgroundColor: tokens.primary,
        color: tokens.primaryForeground,
        borderColor: "transparent",
      };
    case "secondary":
      return {
        backgroundColor: tokens.secondary,
        color: tokens.secondaryForeground,
        borderColor: "transparent",
      };
    case "outline":
      return {
        backgroundColor: "transparent",
        color: tokens.foreground,
        borderColor: tokens.border,
      };
    case "destructive":
      return {
        backgroundColor: tokens.destructive,
        color: "white",
        borderColor: "transparent",
      };
    default:
      return assertNever(variant, "badge variant");
  }
}

/** The hover colors of one variant, applied only when the badge is a link or a button. */
function variantHover(variant: BadgeVariant): CssInJs {
  switch (variant) {
    case "default":
      return { backgroundColor: mix(tokens.primary, 90) };
    case "secondary":
      return { backgroundColor: mix(tokens.secondary, 80) };
    case "outline":
      return { backgroundColor: tokens.accent, color: tokens.accentForeground };
    case "destructive":
      return { backgroundColor: mix(tokens.destructive, 90) };
    default:
      return assertNever(variant, "badge variant");
  }
}

/** The base look of a badge root, in the `default` variant. */
function badgeChrome(): CssInJs {
  return {
    boxSizing: "border-box",
    display: "inline-flex",
    flexShrink: "0",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.25rem",
    width: "fit-content",
    height: "1.25rem",
    padding: "0.125rem 0.5rem",
    overflow: "hidden",
    whiteSpace: "nowrap",
    font: "inherit",
    fontSize: "0.75rem",
    lineHeight: "1rem",
    fontWeight: "500",
    borderRadius: tokens.radius4xl,
    borderWidth: "1px",
    borderStyle: "solid",
    textDecorationLine: "none",
    transition: "color 150ms, background-color 150ms, box-shadow 150ms, border-color 150ms",
    ...variantLook("default"),
  };
}

/**
 * The Badge recipe. Variant rules come from the spec's `badgeVariants`, so a new look value
 * fails typecheck here until it is styled.
 */
export function badgeRecipe(): CssInJs {
  const root = badgeAnatomy.root.selector;
  // A plain badge is static text. Hover applies only to a badge rendered as a link (`:any-link`)
  // or an enabled button (`:enabled`); pseudo-classes, so the recipe never selects on tag names.
  const interactive = `${root}:is(:any-link, :enabled)`;

  const recipe: CssInJs = {
    [root]: badgeChrome(),
    [`${interactive}:hover`]: variantHover("default"),
    [`${root} svg, ${root} [data-icon]`]: {
      pointerEvents: "none",
      flexShrink: "0",
      width: "0.75rem",
      height: "0.75rem",
    },
    // An icon at an edge needs less room than text, as in shadcn's badge.
    [`${root}:has(> [data-icon="inline-start"])`]: {
      paddingInlineStart: "0.375rem",
    },
    [`${root}:has(> [data-icon="inline-end"])`]: {
      paddingInlineEnd: "0.375rem",
    },
  };

  for (const variant of badgeVariants) {
    recipe[`${root}[data-variant="${variant}"]`] = variantLook(variant);
    recipe[`${interactive}[data-variant="${variant}"]:hover`] = variantHover(variant);
  }

  // Dark mode follows Button: the light destructive red is too bright on a dark surface, and
  // the light border token is too faint for an outline.
  recipe[`.dark ${root}[data-variant="destructive"]`] = {
    backgroundColor: mix(tokens.destructive, 60),
  };
  recipe[`.dark ${root}[data-variant="outline"]`] = {
    borderColor: tokens.input,
  };
  recipe[`.dark ${interactive}[data-variant="outline"]:hover`] = {
    backgroundColor: mix(tokens.input, 50),
  };
  recipe[`.dark ${interactive}[data-variant="destructive"]:hover`] = {
    backgroundColor: mix(tokens.destructive, 50),
  };

  // Last: the variant rules have the same specificity and set `border-color`, so an earlier
  // focus rule would lose its ring color to them.
  recipe[`${root}:focus-visible`] = focusRing();

  return recipe;
}
