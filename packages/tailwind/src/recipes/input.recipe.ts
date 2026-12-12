// Styles Input: a bordered text box in three sizes whose heights match the Button sizes of the
// same names, with focus, invalid, disabled, placeholder, and file-picker states. Textarea
// shares the chrome and the states through `textControlLook()` and `textControlStates()`.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { inputAnatomy } from "../../../spec/src/input/input.anatomy";
import { inputSizes, type InputSize } from "../../../spec/src/input/input.look";
import { assertNever } from "../assert-never";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** Heights and paddings per size. Heights equal the Button recipe's `sm`, `md`, and `lg`. */
function sizeLook(size: InputSize): CssInJs {
  switch (size) {
    case "sm":
      return { height: "2rem", padding: "0.25rem 0.625rem" };
    case "md":
      return { height: "2.25rem", padding: "0.25rem 0.75rem" };
    case "lg":
      return { height: "2.5rem", padding: "0.5rem 0.75rem" };
    default:
      return assertNever(size, "input size");
  }
}

/** The resting look shared by Input and Textarea: border, surface, text, and transitions. */
export function textControlLook(): CssInJs {
  return {
    boxSizing: "border-box",
    width: "100%",
    minWidth: "0",
    margin: "0",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: tokens.input,
    borderRadius: tokens.radiusMd,
    backgroundColor: "transparent",
    color: tokens.foreground,
    font: "inherit",
    // 16px below the md breakpoint keeps iOS Safari from zooming into the control on focus.
    fontSize: "1rem",
    lineHeight: "1.5rem",
    boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    outline: "none",
    transition: "color 150ms, box-shadow 150ms, border-color 150ms",
    // Nested in the rule so the helper carries its own breakpoint to every control that
    // spreads it (Input and Textarea).
    "@media (min-width: 48rem)": {
      fontSize: "0.875rem",
    },
  };
}

/**
 * The state rules shared by Input and Textarea, for the control selected by `root`: focus ring,
 * invalid (`aria-invalid`, or `data-invalid` inside a field), disabled, placeholder, selection,
 * and the dark-mode surface.
 */
export function textControlStates(root: string): CssInJs {
  const invalid = `${root}[aria-invalid="true"], ${root}[data-invalid]`;
  const invalidFocus = `${root}[aria-invalid="true"]:focus-visible, ${root}[data-invalid]:focus-visible`;
  return {
    [`${root}::placeholder`]: {
      color: tokens.mutedForeground,
      opacity: "1",
    },
    [`${root}::selection`]: {
      backgroundColor: tokens.primary,
      color: tokens.primaryForeground,
    },
    [`${root}:focus-visible`]: focusRing(),
    [invalid]: {
      borderColor: tokens.destructive,
    },
    [invalidFocus]: {
      borderColor: tokens.destructive,
      boxShadow: `0 0 0 3px ${mix(tokens.destructive, 20)}`,
    },
    [`${root}:disabled, ${root}[data-disabled]`]: {
      pointerEvents: "none",
      cursor: "not-allowed",
      opacity: "0.5",
    },
    [`.dark ${root}`]: {
      backgroundColor: mix(tokens.input, 30),
    },
    [`.dark ${root}[aria-invalid="true"]:focus-visible, .dark ${root}[data-invalid]:focus-visible`]:
      {
        boxShadow: `0 0 0 3px ${mix(tokens.destructive, 40)}`,
      },
  };
}

/**
 * The Input recipe. Size rules come from the spec's `inputSizes`, so a new size fails typecheck
 * here until it is styled.
 */
export function inputRecipe(): CssInJs {
  const root = inputAnatomy.root.selector;

  const recipe: CssInJs = {
    [root]: {
      ...textControlLook(),
      display: "flex",
      ...sizeLook("md"),
    },
    ...textControlStates(root),
    [`${root}::file-selector-button`]: {
      display: "inline-flex",
      height: "1.75rem",
      marginInlineEnd: "0.5rem",
      padding: "0",
      border: "0",
      backgroundColor: "transparent",
      color: tokens.foreground,
      font: "inherit",
      fontSize: "0.875rem",
      fontWeight: "500",
    },
  };

  for (const size of inputSizes) {
    recipe[`${root}[data-size="${size}"]`] = sizeLook(size);
  }

  return recipe;
}
