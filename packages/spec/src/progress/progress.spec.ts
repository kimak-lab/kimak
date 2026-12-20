import type { ComponentSpec } from "../types.js";
import { progressAria, progressKeyboard } from "./progress.a11y.js";
import type { ProgressPart } from "./progress.anatomy.js";
import { progressLook } from "./progress.look.js";
import { progressParts } from "./progress.parts.js";
import type { ProgressProps } from "./progress.types.js";

/** The full contract of the progress bar. */
export const progressSpec = {
  name: "progress",
  kind: "look",
  description:
    "A bar that shows how far a task has come, or that it is running without a known end. Look-only: it has no machine, and `progressAttrs()` computes its role, ARIA values, state, and the variable the recipe sizes the indicator with.",
  parts: progressParts,
  props: {
    value: {
      type: "number | null",
      description:
        "How far the task has come, from 0 to `max`; a value outside that range is clamped to it. `null`, omitted, or not a finite number means the task has no known end and the bar is indeterminate.",
    },
    max: {
      type: "number",
      description:
        "The value that means the task is complete. It must be a finite number greater than 0; any other value makes the bar indeterminate.",
      default: "100",
    },
  },
  events: {},
  keyboard: progressKeyboard,
  aria: progressAria,
  look: progressLook,
} as const satisfies ComponentSpec<ProgressPart, keyof ProgressProps, never>;
