// Styles Toggle in the shadcn/ui look: a transparent (default) or bordered (outline) button that
// takes a tint of the text color while it is on (`data-state="on"`), in three sizes whose heights match
// the Button sizes. Toggle Group items share the look through `toggleLook()` and `toggleStates()`.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { toggleAnatomy } from "../../../spec/src/toggle/toggle.anatomy";
import {
  toggleSizes,
  toggleVariants,
  type ToggleSize,
  type ToggleVariant,
} from "../../../spec/src/toggle/toggle.look";
import { assertNever } from "../assert-never";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** Height, minimum width, and padding per size. Heights equal the Button sizes of the same name. */
function sizeLook(size: ToggleSize): CssInJs {
  switch (size) {
    case "sm":
      return { height: "2rem", minWidth: "2rem", padding: "0 0.375rem" };
    case "md":
      return { height: "2.25rem", minWidth: "2.25rem", padding: "0 0.5rem" };
    case "lg":
      return { height: "2.5rem", minWidth: "2.5rem", padding: "0 0.625rem" };
    default:
      return assertNever(size, "toggle size");
  }
}

function variantLook(variant: ToggleVariant): CssInJs {
  switch (variant) {
    case "default":
      return { backgroundColor: "transparent", borderColor: "transparent", boxShadow: "none" };
    case "outline":
      return {
        backgroundColor: "transparent",
        borderColor: tokens.input,
        boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      };
    default:
      return assertNever(variant, "toggle variant");
  }
}

function variantHover(variant: ToggleVariant): CssInJs {
  switch (variant) {
    case "default":
      return { backgroundColor: tokens.muted, color: tokens.mutedForeground };
    case "outline":
      return { backgroundColor: tokens.accent, color: tokens.accentForeground };
    default:
      return assertNever(variant, "toggle variant");
  }
}

/**
 * The resting look of a toggle-like button: the `md` size and the `default` variant. Toggle
 * Group spreads it under its item selector.
 */
export function toggleLook(): CssInJs {
  return {
    boxSizing: "border-box",
    position: "relative",
    display: "inline-flex",
    flexShrink: "0",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    whiteSpace: "nowrap",
    margin: "0",
    font: "inherit",
    fontSize: "0.875rem",
    fontWeight: "500",
    lineHeight: "1.25",
    color: tokens.foreground,
    borderRadius: tokens.radiusMd,
    borderWidth: "1px",
    borderStyle: "solid",
    outline: "none",
    transition: "color 150ms, background-color 150ms, box-shadow 150ms, border-color 150ms",
    cursor: "default",
    ...sizeLook("md"),
    ...variantLook("default"),
  };
}

/**
 * The state, variant, and size rules of a toggle-like button selected by `root`: hover, every
 * `data-variant`, the on state, every `data-size`, disabled, and icons. The focus ring is left
 * to the caller, which must emit `${root}:focus-visible` with `focusRing()` after these rules
 * (the variants set `border-color` and `box-shadow` with the same specificity).
 */
export function toggleStates(root: string): CssInJs {
  const rules: CssInJs = {
    [`${root}:hover`]: variantHover("default"),
  };

  for (const variant of toggleVariants) {
    rules[`${root}[data-variant="${variant}"]`] = variantLook(variant);
    rules[`${root}[data-variant="${variant}"]:hover`] = variantHover(variant);
  }

  // After the variants and their hover: the on surface wins over the resting and the default
  // hover looks, which have the same specificity. It is a tint of the text color, not the accent
  // surface: the accent is almost the page color, so a pressed toggle on a muted surface (a
  // toolbar, a card) would look the same as one that is off.
  rules[`${root}[data-state="on"]`] = {
    backgroundColor: mix(tokens.foreground, 10),
    color: tokens.foreground,
  };

  for (const size of toggleSizes) {
    rules[`${root}[data-size="${size}"]`] = sizeLook(size);
  }

  rules[`${root}:disabled, ${root}[data-disabled]`] = {
    pointerEvents: "none",
    opacity: "0.5",
  };
  rules[`${root} svg`] = {
    pointerEvents: "none",
    flexShrink: "0",
    width: "1rem",
    height: "1rem",
  };

  return rules;
}

/** The Toggle recipe. Variant and size rules come from the spec's `toggleVariants` and `toggleSizes`. */
export function toggleRecipe(): CssInJs {
  const root = toggleAnatomy.root.selector;
  return {
    [root]: toggleLook(),
    ...toggleStates(root),
    [`${root}:focus-visible`]: focusRing(),
  };
}
