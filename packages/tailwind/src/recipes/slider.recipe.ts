// Styles Slider: a thin rounded track in a tint of the text color, a primary range inside it, and round
// thumbs with a primary border, in both orientations, with hover, focus, invalid, read-only, and
// disabled states in light and dark. Positions come from the machine as inline logical insets
// in percent, so nothing here depends on the text direction. The thumbs are positioned against
// the root and centered across the track by the root's flex alignment (an absolutely positioned
// flex child keeps the container's alignment as its static position). The hidden inputs carry
// their own inline visually-hidden style and are not styled here.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { sliderAnatomy } from "../../../spec/src/slider/slider.anatomy";
import { focusRing, mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The Slider recipe, close to shadcn/ui's slider. */
export function sliderRecipe(): CssInJs {
  const root = sliderAnatomy.root.selector;
  const track = sliderAnatomy.track.selector;
  const range = sliderAnatomy.range.selector;
  const thumb = sliderAnatomy.thumb.selector;
  const horizontal = '[data-orientation="horizontal"]';
  const vertical = '[data-orientation="vertical"]';
  const invalidFocus = `${thumb}[aria-invalid="true"]:focus-visible, ${thumb}[data-invalid]:focus-visible`;

  return {
    [root]: {
      position: "relative",
      display: "flex",
      alignItems: "center",
      boxSizing: "border-box",
      userSelect: "none",
    },
    [`${root}${horizontal}`]: {
      width: "100%",
    },
    [`${root}${vertical}`]: {
      flexDirection: "column",
      width: "auto",
      height: "100%",
      minHeight: "11rem",
    },
    [`${root}[data-disabled]`]: {
      cursor: "not-allowed",
      opacity: "0.5",
    },
    [track]: {
      position: "relative",
      flexGrow: "1",
      overflow: "hidden",
      borderRadius: "9999px",
      // A tint of the text color, not the muted surface: on a muted surface (a card, a toolbar)
      // a muted track would disappear and leave the range floating.
      backgroundColor: mix(tokens.foreground, 12),
    },
    [`${track}${horizontal}`]: {
      width: "100%",
      height: "0.375rem",
    },
    [`${track}${vertical}`]: {
      width: "0.375rem",
      height: "100%",
    },
    [range]: {
      backgroundColor: tokens.primary,
    },
    [`${range}${horizontal}`]: {
      height: "100%",
    },
    [`${range}${vertical}`]: {
      width: "100%",
    },
    [thumb]: {
      display: "block",
      boxSizing: "border-box",
      flexShrink: "0",
      width: "1rem",
      height: "1rem",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: tokens.primary,
      borderRadius: "9999px",
      backgroundColor: tokens.background,
      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      outline: "none",
      cursor: "grab",
    },
    [`${thumb}[data-dragging]`]: {
      cursor: "grabbing",
    },
    [`${thumb}[data-readonly]`]: {
      cursor: "default",
    },
    [`${thumb}[data-disabled]`]: {
      cursor: "not-allowed",
    },
    [`${thumb}:hover:not([data-disabled], [data-readonly])`]: {
      boxShadow: `0 0 0 4px ${mix(tokens.ring, 50)}`,
    },
    [`${thumb}[aria-invalid="true"], ${thumb}[data-invalid]`]: {
      borderColor: tokens.destructive,
    },
    // After the state rules: they set border-color and box-shadow at the same specificity, so a
    // focus rule emitted before them would lose its ring.
    [`${thumb}:focus-visible`]: focusRing(),
    [invalidFocus]: {
      borderColor: tokens.destructive,
      boxShadow: `0 0 0 3px ${mix(tokens.destructive, 20)}`,
    },
    [`.dark ${thumb}[aria-invalid="true"]:focus-visible, .dark ${thumb}[data-invalid]:focus-visible`]:
      {
        boxShadow: `0 0 0 3px ${mix(tokens.destructive, 40)}`,
      },
    // Only the ring and the colors animate. The position is never transitioned: it follows the
    // pointer frame by frame, and a transition would make the thumb lag behind it.
    "@media (prefers-reduced-motion: no-preference)": {
      [thumb]: {
        transition: "box-shadow 150ms, border-color 150ms",
      },
    },
  };
}
