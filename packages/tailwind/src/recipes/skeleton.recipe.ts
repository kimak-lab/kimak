// Styles Skeleton: a rounded block, tinted with the text color, that pulses while content loads.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { skeletonAnatomy } from "../../../spec/src/skeleton/skeleton.anatomy";
import { mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The name of the skeleton's pulse keyframes. */
const PULSE_KEYFRAMES = "kimak-skeleton-pulse";

/**
 * The Skeleton recipe. The block has no size of its own: set `width` and `height` on it. The
 * pulse runs only when the user has not asked for reduced motion; without it the block stays
 * still, which still reads as a placeholder.
 */
export function skeletonRecipe(): CssInJs {
  const root = skeletonAnatomy.root.selector;
  return {
    [`@keyframes ${PULSE_KEYFRAMES}`]: {
      "50%": { opacity: "0.5" },
    },
    [root]: {
      borderRadius: tokens.radiusMd,
      // A translucent tint of the text color instead of shadcn's `accent`: `accent` equals
      // `muted` in the theme, so a skeleton on a muted surface would vanish. The tint shows on
      // any surface, in light and dark mode.
      backgroundColor: mix(tokens.foreground, 10),
    },
    "@media (prefers-reduced-motion: no-preference)": {
      [root]: {
        animation: `${PULSE_KEYFRAMES} 2s cubic-bezier(0.4, 0, 0.6, 1) infinite`,
      },
    },
  };
}
