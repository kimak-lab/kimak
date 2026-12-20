// Styles Collapsible: nothing but motion. The content clips its overflow and animates its height
// between 0 and its natural size, which the adapters measure into `--kimak-collapsible-content-
// height`. The trigger and the root stay unstyled, as in shadcn/ui.
//
// The keyframes and the motion rules are exported so Accordion reuses them for its own scope
// instead of restating the values.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { collapsibleAnatomy } from "../../../spec/src/collapsible/collapsible.anatomy";
import type { CssInJs } from "../types";

/**
 * The custom property the content's natural height is written to, and the one the keyframes
 * read. It is the `--kimak-collapsible-content-height` of the spec.
 */
export const COLLAPSIBLE_HEIGHT_VAR = "--kimak-collapsible-content-height";

/** The name of the keyframes that grow the content from 0 to its natural height. */
export const COLLAPSIBLE_DOWN_KEYFRAMES = "kimak-collapsible-down";

/** The name of the keyframes that shrink the content from its natural height to 0. */
export const COLLAPSIBLE_UP_KEYFRAMES = "kimak-collapsible-up";

/**
 * The two `@keyframes` rules of the collapse motion. They read `--kimak-collapsible-content-
 * height` from the animated element. A recipe that spreads them also calls
 * {@link collapsibleMotion} with its own height variable, which points that variable here.
 */
export function collapsibleKeyframes(): CssInJs {
  return {
    [`@keyframes ${COLLAPSIBLE_DOWN_KEYFRAMES}`]: {
      from: { height: "0" },
      to: { height: `var(${COLLAPSIBLE_HEIGHT_VAR})` },
    },
    [`@keyframes ${COLLAPSIBLE_UP_KEYFRAMES}`]: {
      from: { height: `var(${COLLAPSIBLE_HEIGHT_VAR})` },
      to: { height: "0" },
    },
  };
}

/**
 * The declarations of a collapsing content: it clips what the shrinking height would otherwise
 * spill. Spread it under the content selector, outside the reduced-motion block.
 */
export function collapsibleContentLook(): CssInJs {
  return { overflow: "hidden" };
}

/**
 * The motion rules of a collapsing content: it grows on `data-state="open"` and shrinks on
 * `data-state="closed"`. Place the result inside `@media (prefers-reduced-motion:
 * no-preference)` and add {@link collapsibleKeyframes} to the sheet.
 *
 * @param content - The selector of the content part, scoped to the component's own
 * `data-scope`.
 * @param heightVar - The custom property the adapter writes the content's natural height to.
 * Another scope (Accordion) passes its own; the rules then point the keyframes' variable at it.
 *
 * @example
 * ```ts
 * const content = accordionAnatomy.content.selector;
 * return {
 *   ...collapsibleKeyframes(),
 *   [content]: collapsibleContentLook(),
 *   "@media (prefers-reduced-motion: no-preference)": collapsibleMotion(
 *     content,
 *     "--kimak-accordion-content-height",
 *   ),
 * };
 * ```
 */
export function collapsibleMotion(
  content: string,
  heightVar: string = COLLAPSIBLE_HEIGHT_VAR,
): CssInJs {
  const motion: CssInJs = {};
  // The keyframes are shared, so they read one variable. Pointing it at the scope's own variable
  // on the animated element keeps the keyframes identical in every recipe. The default variable
  // must not point at itself: that would be a cycle, and the height would never resolve.
  if (heightVar !== COLLAPSIBLE_HEIGHT_VAR) {
    motion[content] = { [COLLAPSIBLE_HEIGHT_VAR]: `var(${heightVar})` };
  }
  motion[`${content}[data-state="open"]`] = {
    animation: `${COLLAPSIBLE_DOWN_KEYFRAMES} 200ms ease-out`,
  };
  // `forwards` holds the collapsed frame between the end of the animation and the unmount, so
  // the content does not flash back to full height for a frame. A closing content also ignores
  // the pointer: it is on its way out and must not take clicks meant for what moves up under it.
  motion[`${content}[data-state="closed"]`] = {
    animation: `${COLLAPSIBLE_UP_KEYFRAMES} 200ms ease-out forwards`,
    pointerEvents: "none",
  };
  return motion;
}

/**
 * The Collapsible recipe. The content clips its overflow, and animates its height in on
 * `data-state="open"` and out on `data-state="closed"` (the adapters keep a closing content
 * mounted until its animation ends), both only when the user has not asked for reduced motion.
 */
export function collapsibleRecipe(): CssInJs {
  const content = collapsibleAnatomy.content.selector;

  return {
    ...collapsibleKeyframes(),
    [content]: collapsibleContentLook(),
    "@media (prefers-reduced-motion: no-preference)": collapsibleMotion(content),
  };
}
