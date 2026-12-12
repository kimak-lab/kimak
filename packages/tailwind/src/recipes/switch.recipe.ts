// Styles Switch: a pill track that fills with the primary color while on, and a round thumb
// that slides to the end of the track, in both sizes, with focus, invalid, and disabled states
// in light and dark. The slide is a CSS transition, off under reduced motion. The hidden input
// carries its own inline visually-hidden style and is not styled here.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { switchAnatomy } from "../../../spec/src/switch/switch.anatomy";
import { switchSizes, type SwitchSize } from "../../../spec/src/switch/switch.look";
import { assertNever } from "../assert-never";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The track (root) box of each size, as in shadcn/ui. */
function trackSize(size: SwitchSize): CssInJs {
  switch (size) {
    case "sm":
      return { width: "1.5rem", height: "0.875rem" };
    case "md":
      return { width: "2rem", height: "1.15rem" };
    default:
      return assertNever(size, "switch size");
  }
}

/**
 * The thumb box of each size. While on, the thumb moves by its own width minus the track's two
 * 1px borders, which lands it flush with the end of the track in both sizes.
 */
function thumbSize(size: SwitchSize): CssInJs {
  switch (size) {
    case "sm":
      return { width: "0.75rem", height: "0.75rem" };
    case "md":
      return { width: "1rem", height: "1rem" };
    default:
      return assertNever(size, "switch size");
  }
}

/** The Switch recipe, close to shadcn/ui's switch. */
export function switchRecipe(): CssInJs {
  const root = switchAnatomy.root.selector;
  const thumb = switchAnatomy.thumb.selector;
  const checked = `${root}[data-state="checked"]`;
  const invalid = `${root}[aria-invalid="true"], ${root}[data-invalid]`;
  const invalidFocus = `${root}[aria-invalid="true"]:focus-visible, ${root}[data-invalid]:focus-visible`;

  const recipe: CssInJs = {
    [root]: {
      boxSizing: "border-box",
      display: "inline-flex",
      flexShrink: "0",
      alignItems: "center",
      ...trackSize("md"),
      margin: "0",
      padding: "0",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "transparent",
      borderRadius: "9999px",
      backgroundColor: tokens.input,
      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      outline: "none",
      cursor: "default",
      transition: "background-color 150ms, border-color 150ms, box-shadow 150ms",
    },
    [`.dark ${root}`]: {
      backgroundColor: mix(tokens.input, 80),
    },
    [checked]: {
      backgroundColor: tokens.primary,
    },
    // Same specificity as the dark surface above, so it must follow it.
    [`.dark ${checked}`]: {
      backgroundColor: tokens.primary,
    },
    [invalid]: {
      borderColor: tokens.destructive,
    },
    [`${root}:disabled, ${root}[data-disabled]`]: {
      cursor: "not-allowed",
      opacity: "0.5",
    },
    [thumb]: {
      boxSizing: "border-box",
      display: "flex",
      flexShrink: "0",
      alignItems: "center",
      justifyContent: "center",
      ...thumbSize("md"),
      borderRadius: "9999px",
      backgroundColor: tokens.background,
      color: tokens.foreground,
      pointerEvents: "none",
      transform: "translateX(0)",
    },
    [`.dark ${thumb}`]: {
      backgroundColor: tokens.foreground,
      color: tokens.background,
    },
    [`${thumb}[data-state="checked"]`]: {
      transform: "translateX(calc(100% - 2px))",
    },
    [`.dark ${thumb}[data-state="checked"]`]: {
      backgroundColor: tokens.primaryForeground,
      color: tokens.primary,
    },
    // `transform` has no logical form, so right-to-left text gets its own rule: the thumb starts
    // at the right (the track is a flex row) and slides left. The root always writes `dir`.
    [`${root}[dir="rtl"] ${thumb}[data-state="checked"]`]: {
      transform: "translateX(calc(-100% + 2px))",
    },
    [`${thumb} svg`]: {
      flexShrink: "0",
      width: "75%",
      height: "75%",
    },
  };

  for (const size of switchSizes) {
    recipe[`${root}[data-size="${size}"]`] = trackSize(size);
    recipe[`${root}[data-size="${size}"] ${thumb}`] = thumbSize(size);
  }

  // After the state and size rules: they set border-color at the same specificity, so a focus
  // rule emitted before them would lose its ring.
  recipe[`${root}:focus-visible`] = focusRing();
  recipe[invalidFocus] = {
    borderColor: tokens.destructive,
    boxShadow: `0 0 0 3px ${mix(tokens.destructive, 20)}`,
  };
  recipe[
    `.dark ${root}[aria-invalid="true"]:focus-visible, .dark ${root}[data-invalid]:focus-visible`
  ] = {
    boxShadow: `0 0 0 3px ${mix(tokens.destructive, 40)}`,
  };

  recipe["@media (prefers-reduced-motion: no-preference)"] = {
    [thumb]: {
      transition: "transform 150ms ease-out",
    },
  };

  return recipe;
}
