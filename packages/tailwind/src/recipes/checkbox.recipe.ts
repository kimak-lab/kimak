// Styles Checkbox: a small bordered square that fills with the primary color while checked or
// indeterminate, with focus, invalid, and disabled states in light and dark. The indicator draws
// a check or a dash in CSS while it is empty; an icon passed as its content replaces the mark.
// The hidden input carries its own inline visually-hidden style and is not styled here.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { checkboxAnatomy } from "../../../spec/src/checkbox/checkbox.anatomy";
import { checkGlyph, dashGlyph } from "../glyphs";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The Checkbox recipe, close to shadcn/ui's checkbox. */
export function checkboxRecipe(): CssInJs {
  const root = checkboxAnatomy.root.selector;
  const indicator = checkboxAnatomy.indicator.selector;
  const filled = `${root}[data-state="checked"], ${root}[data-state="indeterminate"]`;
  const invalid = `${root}[aria-invalid="true"], ${root}[data-invalid]`;
  const invalidFocus = `${root}[aria-invalid="true"]:focus-visible, ${root}[data-invalid]:focus-visible`;

  return {
    [root]: {
      boxSizing: "border-box",
      display: "inline-flex",
      flexShrink: "0",
      alignItems: "center",
      justifyContent: "center",
      width: "1rem",
      height: "1rem",
      margin: "0",
      padding: "0",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: tokens.controlBorder,
      borderRadius: "4px",
      backgroundColor: "transparent",
      color: tokens.primaryForeground,
      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      outline: "none",
      cursor: "default",
      transition: "box-shadow 150ms, border-color 150ms",
    },
    [`.dark ${root}`]: {
      backgroundColor: mix(tokens.input, 30),
    },
    [filled]: {
      backgroundColor: tokens.primary,
      borderColor: tokens.primary,
      color: tokens.primaryForeground,
    },
    // Same specificity as the dark surface above, so it must follow it.
    [`.dark ${root}[data-state="checked"], .dark ${root}[data-state="indeterminate"]`]: {
      backgroundColor: tokens.primary,
    },
    [invalid]: {
      borderColor: tokens.destructive,
    },
    [`${root}:disabled, ${root}[data-disabled]`]: {
      cursor: "not-allowed",
      opacity: "0.5",
    },
    // After the state rules: they set border-color at the same specificity.
    [`${root}:focus-visible`]: focusRing(),
    [invalidFocus]: {
      borderColor: tokens.destructive,
      boxShadow: `0 0 0 3px ${mix(tokens.destructive, 20)}`,
    },
    [`.dark ${root}[aria-invalid="true"]:focus-visible, .dark ${root}[data-invalid]:focus-visible`]:
      {
        boxShadow: `0 0 0 3px ${mix(tokens.destructive, 40)}`,
      },
    [indicator]: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "currentColor",
      pointerEvents: "none",
    },
    [`${indicator} svg`]: {
      flexShrink: "0",
      width: "0.875rem",
      height: "0.875rem",
    },
    [`${indicator}[data-state="checked"]:empty::after`]: checkGlyph(),
    [`${indicator}[data-state="indeterminate"]:empty::after`]: dashGlyph(),
  };
}
