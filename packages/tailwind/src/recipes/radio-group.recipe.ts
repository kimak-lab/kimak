// Styles Radio Group: the group is a grid with a small gap, and each item is a small round bordered
// control that shows a dot while checked, with focus, invalid, and disabled states in light and
// dark. The indicator draws the dot in CSS while it is empty; an icon passed as its content
// replaces the dot. The hidden inputs carry their own inline visually-hidden style and are not
// styled here.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { radioGroupAnatomy } from "../../../spec/src/radio-group/radio-group.anatomy";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The Radio Group recipe, close to shadcn/ui's radio group. */
export function radioGroupRecipe(): CssInJs {
  const root = radioGroupAnatomy.root.selector;
  const item = radioGroupAnatomy.item.selector;
  const indicator = radioGroupAnatomy.indicator.selector;
  const checked = `${item}[data-state="checked"]`;
  const invalid = `${item}[aria-invalid="true"], ${item}[data-invalid]`;
  const invalidFocus = `${item}[aria-invalid="true"]:focus-visible, ${item}[data-invalid]:focus-visible`;

  return {
    [root]: {
      display: "grid",
      gap: "0.75rem",
      width: "fit-content",
    },
    // Items sit side by side in one row; the grid keeps the gap in both orientations.
    [`${root}[data-orientation="horizontal"]`]: {
      gridAutoFlow: "column",
      gridAutoColumns: "max-content",
      alignItems: "center",
    },
    [item]: {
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
      borderRadius: "9999px",
      backgroundColor: "transparent",
      color: tokens.primary,
      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      outline: "none",
      cursor: "default",
      transition: "box-shadow 150ms, border-color 150ms",
    },
    [`.dark ${item}`]: {
      backgroundColor: mix(tokens.input, 30),
    },
    [checked]: {
      borderColor: tokens.primary,
    },
    [invalid]: {
      borderColor: tokens.destructive,
      color: tokens.destructive,
    },
    [`${item}:disabled, ${item}[data-disabled]`]: {
      cursor: "not-allowed",
      opacity: "0.5",
    },
    // After the state rules: they set border-color at the same specificity.
    [`${item}:focus-visible`]: focusRing(),
    [invalidFocus]: {
      borderColor: tokens.destructive,
      boxShadow: `0 0 0 3px ${mix(tokens.destructive, 20)}`,
    },
    [`.dark ${item}[aria-invalid="true"]:focus-visible, .dark ${item}[data-invalid]:focus-visible`]:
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
      width: "0.5rem",
      height: "0.5rem",
      fill: "currentColor",
    },
    // A dot is a plain circle, so it is drawn here instead of in `glyphs.ts`.
    [`${indicator}[data-state="checked"]:empty::after`]: {
      content: '""',
      display: "block",
      width: "0.5rem",
      height: "0.5rem",
      borderRadius: "9999px",
      backgroundColor: "currentColor",
    },
  };
}
