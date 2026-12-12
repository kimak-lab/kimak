// Motion shared by several recipes. Each recipe that uses shared keyframes spreads their
// definition (`...spinKeyframes()`), so the recipe still works when an app includes it alone;
// the plugin keeps one copy when several included recipes carry the same keyframes.
// Keyframes used by a single recipe stay in that recipe.

import type { CssInJs } from "./types";

/** The name of the shared rotation keyframes. */
export const SPIN_KEYFRAMES = "kimak-spin";

/** The `@keyframes kimak-spin` rule: one full turn. */
export function spinKeyframes(): CssInJs {
  return {
    [`@keyframes ${SPIN_KEYFRAMES}`]: {
      to: { transform: "rotate(360deg)" },
    },
  };
}

/**
 * The look of a spinning ring: a circle with one transparent side, rotated by `kimak-spin`.
 * Used by Spinner and by the loading indicator of Button. Pair it with `spinKeyframes()`.
 *
 * @param box - The ring's `width` and `height`.
 */
export function spinnerGlyph(box: CssInJs): CssInJs {
  return {
    display: "inline-block",
    boxSizing: "border-box",
    ...box,
    flexShrink: "0",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: "currentColor",
    borderRightColor: "transparent",
    borderRadius: "50%",
    // Not gated on reduced motion: the rotation is the only sign of progress, and it turns in
    // place without moving across the screen.
    animation: `${SPIN_KEYFRAMES} 0.65s linear infinite`,
  };
}
