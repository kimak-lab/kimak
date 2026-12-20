// Styles Progress: a full-width pill track in the Slider's track color (a tint of the foreground,
// so it stays visible on a muted surface) with a primary indicator that fills
// the share of it written to `--kimak-progress-value`, from the start side so it mirrors in
// right-to-left. While the bar is indeterminate the indicator is a segment that slides across the
// track; without motion it is a static partial fill. The width eases only when the user has not
// asked for reduced motion. `data-state="complete"` needs no look of its own.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { progressAnatomy } from "../../../spec/src/progress/progress.anatomy";
import { progressSizes, type ProgressSize } from "../../../spec/src/progress/progress.look";
import { assertNever } from "../assert-never";
import { mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The name of the keyframes that slide the indeterminate segment across the track. */
const INDETERMINATE_KEYFRAMES = "kimak-progress-indeterminate";

/** The share of the track the indeterminate segment covers. */
const SEGMENT_WIDTH = "40%";

/** The thickness of the track per size. */
function sizeLook(size: ProgressSize): CssInJs {
  switch (size) {
    case "sm":
      return { height: "0.25rem" };
    case "md":
      return { height: "0.5rem" };
    default:
      return assertNever(size, "progress size");
  }
}

/**
 * The Progress recipe. Size rules come from the spec's `progressSizes`. The indicator reads
 * `--kimak-progress-value`, which `progressAttrs()` writes as a percentage; without it (while
 * indeterminate) the fill falls back to the static segment.
 */
export function progressRecipe(): CssInJs {
  const root = progressAnatomy.root.selector;
  const indicator = progressAnatomy.indicator.selector;
  const indeterminate = `${root}[data-state="indeterminate"] ${indicator}`;

  const recipe: CssInJs = {
    [`@keyframes ${INDETERMINATE_KEYFRAMES}`]: {
      // Logical offsets, so the segment crosses the track from the start side in both directions
      // of text.
      from: { insetInlineStart: `-${SEGMENT_WIDTH}` },
      to: { insetInlineStart: "100%" },
    },
    [root]: {
      position: "relative",
      boxSizing: "border-box",
      display: "block",
      width: "100%",
      overflow: "hidden",
      borderRadius: "9999px",
      backgroundColor: mix(tokens.foreground, 12),
      ...sizeLook("md"),
    },
  };

  for (const size of progressSizes) {
    recipe[`${root}[data-size="${size}"]`] = sizeLook(size);
  }

  recipe[indicator] = {
    // A block in normal flow starts at the inline-start edge, so the fill grows from the start
    // side without any direction-specific rule.
    display: "block",
    height: "100%",
    width: "var(--kimak-progress-value, 0%)",
    borderRadius: "inherit",
    backgroundColor: tokens.primary,
  };
  recipe[indeterminate] = {
    width: SEGMENT_WIDTH,
  };
  recipe["@media (prefers-reduced-motion: no-preference)"] = {
    [indicator]: {
      transition: "width 300ms ease",
    },
    [indeterminate]: {
      position: "absolute",
      insetBlock: "0",
      insetInlineStart: `-${SEGMENT_WIDTH}`,
      animation: `${INDETERMINATE_KEYFRAMES} 1.5s ease-in-out infinite`,
    },
  };

  return recipe;
}
