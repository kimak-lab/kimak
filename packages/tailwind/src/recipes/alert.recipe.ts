// Styles Alert: a bordered callout in the card colors, a grid that puts an icon in a column at the
// start, and the destructive variant.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { alertAnatomy } from "../../../spec/src/alert/alert.anatomy";
import { alertVariants, type AlertVariant } from "../../../spec/src/alert/alert.look";
import { assertNever } from "../assert-never";
import { mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The colors of one variant, on the root. */
function variantLook(variant: AlertVariant): CssInJs {
  switch (variant) {
    case "default":
      return { backgroundColor: tokens.card, color: tokens.cardForeground };
    case "destructive":
      return { backgroundColor: tokens.card, color: tokens.destructive };
    default:
      return assertNever(variant, "alert variant");
  }
}

/**
 * The Alert recipe. Variant rules come from the spec's `alertVariants`. The icon and the text
 * take the color of the root, so a variant sets one color.
 */
export function alertRecipe(): CssInJs {
  const root = alertAnatomy.root.selector;
  const icon = alertAnatomy.icon.selector;
  const title = alertAnatomy.title.selector;
  const description = alertAnatomy.description.selector;
  const withIcon = `${root}:has(> ${icon})`;

  const recipe: CssInJs = {
    [root]: {
      position: "relative",
      boxSizing: "border-box",
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr)",
      alignItems: "start",
      rowGap: "0.125rem",
      width: "100%",
      paddingBlock: "0.75rem",
      paddingInline: "1rem",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: tokens.border,
      borderRadius: tokens.radiusLg,
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
      ...variantLook("default"),
    },
    // With an icon, the grid gets a 1rem column at the start and every other part moves to the
    // second column, so the text lines up after the icon.
    [withIcon]: {
      gridTemplateColumns: "1rem minmax(0, 1fr)",
      columnGap: "0.75rem",
    },
    [`${withIcon} > :not(${icon})`]: {
      gridColumnStart: "2",
    },
    [icon]: {
      display: "flex",
      gridRow: "span 2",
      width: "1rem",
      height: "1rem",
      // Aligns a 1rem icon with the middle of the 1.25rem first line.
      transform: "translateY(0.125rem)",
      color: "currentColor",
    },
    [`${icon} svg, ${icon} > *`]: {
      flexShrink: "0",
      width: "1rem",
      height: "1rem",
    },
    [title]: {
      margin: "0",
      minHeight: "1rem",
      fontWeight: "500",
      letterSpacing: "-0.025em",
    },
    [description]: {
      display: "grid",
      justifyItems: "start",
      gap: "0.25rem",
      margin: "0",
      color: tokens.mutedForeground,
    },
    [`${description} :where(a)`]: {
      color: "inherit",
      textDecorationLine: "underline",
      textUnderlineOffset: "3px",
    },
  };

  for (const variant of alertVariants) {
    recipe[`${root}[data-variant="${variant}"]`] = variantLook(variant);
  }

  // The destructive description stays red, a little softer than the title, as in shadcn.
  recipe[`${root}[data-variant="destructive"] > ${description}`] = {
    color: mix(tokens.destructive, 90),
  };

  return recipe;
}
