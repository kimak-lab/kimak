import type { PartContract } from "../types.js";
import type { ProgressPart } from "./progress.anatomy.js";

/**
 * Every value of a progress bar's `data-state`: `indeterminate` without a known value,
 * `loading` while the value is below `max`, and `complete` when it reaches `max`.
 */
export const progressDataStates = ["indeterminate", "loading", "complete"] as const;

/** A progress bar's `data-state`. */
export type ProgressDataState = (typeof progressDataStates)[number];

/** The part contracts of the progress bar. */
export const progressParts = {
  root: {
    slot: "root",
    tag: "div",
    role: "progressbar",
    description:
      "The track. It has role=progressbar and reports the value, the maximum, and the state; it needs an accessible name from the consumer.",
    dataAttrs: ["data-state", "data-value", "data-max"],
    dataStates: progressDataStates,
    ariaAttrs: ["aria-valuemin", "aria-valuemax", "aria-valuenow"],
    cssVars: {
      "--kimak-progress-value":
        "The filled share of the track as a percentage, for example 42%. The recipe sizes the indicator with it. It is not set while the bar is indeterminate.",
    },
  },
  indicator: {
    slot: "indicator",
    tag: "div",
    description:
      "The filled part of the track. It is decorative: the children of a progressbar are presentational, so assistive technology reads the root and skips it.",
    dataAttrs: [],
  },
} as const satisfies Record<ProgressPart, PartContract<ProgressPart>>;
