// Styles Button: the root in every variant and size, its icons, and the loading indicator
// (a spinner shown in place of an empty indicator while `data-loading` is set).

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { buttonAnatomy } from "../../../spec/src/button/button.anatomy";
import {
  buttonSizes,
  buttonVariants,
  type ButtonSize,
  type ButtonVariant,
} from "../../../spec/src/button/button.look";
import { assertNever } from "../assert-never";
import { spinKeyframes, spinnerGlyph } from "../motion";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/**
 * The box of one button size: height, padding, gap, and font size. Recipes that give another
 * part the Button look (a pagination link) spread it under their own selector.
 */
export function buttonSizeLook(size: ButtonSize): CssInJs {
  switch (size) {
    case "xs":
      return { height: "1.75rem", padding: "0 0.5rem", gap: "0.25rem", fontSize: "0.75rem" };
    case "sm":
      return { height: "2rem", padding: "0 0.75rem", gap: "0.375rem", fontSize: "0.875rem" };
    case "md":
      return { height: "2.25rem", padding: "0.5rem 1rem", gap: "0.5rem", fontSize: "0.875rem" };
    case "lg":
      return { height: "2.5rem", padding: "0 1.5rem", gap: "0.5rem", fontSize: "0.875rem" };
    case "icon-xs":
      return { width: "1.75rem", height: "1.75rem", padding: "0", gap: "0" };
    case "icon-sm":
      return { width: "2rem", height: "2rem", padding: "0", gap: "0" };
    case "icon":
      return { width: "2.25rem", height: "2.25rem", padding: "0", gap: "0" };
    case "icon-lg":
      return { width: "2.5rem", height: "2.5rem", padding: "0", gap: "0" };
    default:
      return assertNever(size, "button size");
  }
}

/**
 * The box of an icon inside a button of one size. Recipes that give another part the Button look
 * spread it for the icons of that part.
 */
export function buttonIconBox(size: ButtonSize): CssInJs {
  switch (size) {
    case "xs":
    case "icon-xs":
      return { width: "0.75rem", height: "0.75rem" };
    case "sm":
    case "icon-sm":
      return { width: "0.75rem", height: "0.75rem" };
    case "md":
    case "icon":
      return { width: "1rem", height: "1rem" };
    case "lg":
    case "icon-lg":
      return { width: "1.05rem", height: "1.05rem" };
    default:
      return assertNever(size, "button size");
  }
}

/** The colors of one button variant, at rest and on hover, in light and in dark. */
export interface ButtonVariantLook {
  /** The resting look. */
  rest: CssInJs;
  /** What changes on hover. */
  hover: CssInJs;
  /** What the dark theme changes at rest. */
  dark?: CssInJs;
  /** What the dark theme changes on hover. */
  darkHover?: CssInJs;
}

/**
 * The look of one button variant. Recipes that give another part the Button look spread the
 * pieces under their own selectors, in this order: `rest`, `hover`, `dark`, `darkHover`.
 */
export function buttonVariantLook(variant: ButtonVariant): ButtonVariantLook {
  switch (variant) {
    case "default":
      return {
        rest: {
          backgroundColor: tokens.primary,
          color: tokens.primaryForeground,
          borderColor: "transparent",
        },
        hover: { backgroundColor: mix(tokens.primary, 90) },
      };
    case "secondary":
      return {
        rest: {
          backgroundColor: tokens.secondary,
          color: tokens.secondaryForeground,
          borderColor: "transparent",
        },
        hover: { backgroundColor: mix(tokens.secondary, 80) },
      };
    case "outline":
      return {
        rest: {
          backgroundColor: tokens.background,
          color: tokens.foreground,
          borderColor: tokens.border,
          boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        },
        hover: { backgroundColor: tokens.accent, color: tokens.accentForeground },
        dark: { borderColor: tokens.input, backgroundColor: mix(tokens.input, 30) },
        darkHover: { backgroundColor: mix(tokens.input, 50) },
      };
    case "ghost":
      return {
        rest: {
          backgroundColor: "transparent",
          color: tokens.foreground,
          borderColor: "transparent",
        },
        hover: { backgroundColor: tokens.accent, color: tokens.accentForeground },
        darkHover: { backgroundColor: mix(tokens.accent, 50) },
      };
    case "destructive":
      return {
        rest: {
          backgroundColor: tokens.destructive,
          color: "white",
          borderColor: "transparent",
        },
        hover: { backgroundColor: mix(tokens.destructive, 90) },
        dark: { backgroundColor: mix(tokens.destructive, 60) },
      };
    case "link":
      return {
        rest: {
          backgroundColor: "transparent",
          color: tokens.primary,
          borderColor: "transparent",
          boxShadow: "none",
          textDecorationLine: "underline",
          textUnderlineOffset: "4px",
          height: "auto",
          padding: "0",
        },
        hover: { color: mix(tokens.primary, 80) },
      };
    default:
      return assertNever(variant, "button variant");
  }
}

/**
 * The base look of a button root: the shared chrome, the `md` size, and the `default` variant.
 * Recipes that give another part the Button look spread it, then the variant they want.
 */
export function buttonChrome(): CssInJs {
  return {
    boxSizing: "border-box",
    position: "relative",
    display: "inline-flex",
    flexShrink: "0",
    alignItems: "center",
    justifyContent: "center",
    whiteSpace: "nowrap",
    font: "inherit",
    fontWeight: "500",
    lineHeight: "1.25",
    borderRadius: tokens.radiusMd,
    borderWidth: "1px",
    borderStyle: "solid",
    textDecorationLine: "none",
    transition: "color 150ms, background-color 150ms, box-shadow 150ms, border-color 150ms",
    cursor: "default",
    ...buttonSizeLook("md"),
    ...buttonVariantLook("default").rest,
  };
}

/**
 * The Button recipe. Variant and size rules come from the spec's `buttonVariants` and
 * `buttonSizes`, so a new look value fails typecheck here until it is styled.
 */
export function buttonRecipe(): CssInJs {
  const root = buttonAnatomy.root.selector;
  const indicator = buttonAnatomy.indicator.selector;
  const loadingIndicator = `${root}[data-loading] ${indicator}:empty, ${indicator}[data-loading]:empty`;
  const iconTarget = `${root} svg, ${root} [data-icon]`;

  const recipe: CssInJs = {
    ...spinKeyframes(),
    [root]: buttonChrome(),
    [`${root}:hover`]: buttonVariantLook("default").hover,
    [`${root}[data-disabled]`]: {
      pointerEvents: "none",
      opacity: "0.5",
    },
    [`${root}[data-loading]`]: {
      pointerEvents: "none",
      opacity: "1",
      cursor: "wait",
    },
    [indicator]: {
      display: "none",
      flexShrink: "0",
    },
    [`${root}[data-loading] ${indicator}, ${indicator}[data-loading]`]: {
      display: "inline-flex",
    },
    [loadingIndicator]: spinnerGlyph(buttonIconBox("md")),
    [iconTarget]: {
      pointerEvents: "none",
      flexShrink: "0",
      ...buttonIconBox("md"),
    },
    [`${root} [data-icon="inline-start"]`]: {
      marginInlineEnd: "0.125rem",
    },
    [`${root} [data-icon="inline-end"]`]: {
      marginInlineStart: "0.125rem",
    },
  };

  for (const variant of buttonVariants) {
    const look = buttonVariantLook(variant);
    recipe[`${root}[data-variant="${variant}"]`] = look.rest;
    recipe[`${root}[data-variant="${variant}"]:hover`] = look.hover;
  }
  // Dark rules come after every light rule: they are one class more specific, but keeping them
  // together makes the order easy to reason about.
  for (const variant of buttonVariants) {
    const look = buttonVariantLook(variant);
    if (look.dark) recipe[`.dark ${root}[data-variant="${variant}"]`] = look.dark;
    if (look.darkHover) recipe[`.dark ${root}[data-variant="${variant}"]:hover`] = look.darkHover;
  }

  // Sizes come after variants: both have the same specificity, so an explicit `data-size`
  // overrides the `link` variant's `height: auto; padding: 0`, as in shadcn.
  for (const size of buttonSizes) {
    recipe[`${root}[data-size="${size}"]`] = buttonSizeLook(size);
    recipe[`${root}[data-size="${size}"] ${indicator}:empty`] = buttonIconBox(size);
    recipe[`${root}[data-size="${size}"] svg, ${root}[data-size="${size}"] [data-icon]`] =
      buttonIconBox(size);
  }

  // Last on purpose: variant rules have the same specificity and set `border-color` and
  // `box-shadow` (outline), so a focus rule emitted before them would lose its ring.
  recipe[`${root}:focus-visible`] = focusRing();

  return recipe;
}
