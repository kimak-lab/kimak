import type { KeyBinding } from "../types.js";
import type { SkeletonPart } from "./skeleton.anatomy.js";

/** The skeleton is not focusable and handles no keys. */
export const skeletonKeyboard = [] as const satisfies readonly KeyBinding<SkeletonPart>[];

/** The ARIA rules of the skeleton. */
export const skeletonAria = [
  'The root has aria-hidden="true". A skeleton is decoration: a screen reader has nothing to read in a gray block.',
  'Put the loading state on the region that is loading: aria-busy="true" while it loads, removed when the content arrives.',
  'Tell screen reader users that content is loading with text, for example a visually hidden "Loading…" inside the region, or a role="status" message next to it.',
  "Do not put focusable elements inside a skeleton. It is hidden from assistive technology, so a keyboard user would reach a control that has no name.",
] as const;
