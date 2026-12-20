import type { KeyBinding } from "../types.js";
import type { ProgressPart } from "./progress.anatomy.js";

/** The progress bar is not focusable and handles no keys. */
export const progressKeyboard = [] as const satisfies readonly KeyBinding<ProgressPart>[];

/** The ARIA rules of the progress bar. */
export const progressAria = [
  "The root has role=progressbar, aria-valuemin=0, and aria-valuemax set to max.",
  "The root needs an accessible name from you: pass aria-label, or aria-labelledby that points at a visible label. A progress bar without a name is announced as just a progress bar, with no hint of what is progressing.",
  "aria-valuenow is the value clamped to the range from 0 to max. It is left out while the bar is indeterminate, which is how assistive technology tells a task of unknown length from one at 0.",
  'A screen reader announces the value as a percentage of the range. When a percentage is not the right wording (a step count, a file size), pass aria-valuetext yourself, for example aria-valuetext="Step 2 of 5". Kimak never writes it.',
  "A value that is not a finite number, or a max that is not a finite number greater than 0, makes the bar indeterminate and writes no aria-valuenow, so a wrong prop is never announced as a real value.",
  "The indicator is decorative. The children of a progressbar are presentational, so it needs no attribute of its own.",
  "The bar is static: it is never focusable and shows a task's state, it does not change it. To announce completion, update a live region (role=status) when data-state becomes complete.",
] as const;
