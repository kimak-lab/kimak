import { createPartAttrs } from "../look.js";
import type { AnatomyPartAttrs } from "../anatomy.js";
import type { LookContract } from "../types.js";
import { progressAnatomy, type ProgressPart } from "./progress.anatomy.js";
import type { ProgressDataState } from "./progress.parts.js";
import type { ProgressProps } from "./progress.types.js";

/** Every value of the progress `size` look prop. */
export const progressSizes = ["sm", "md"] as const;

/** A progress size, written to `data-size`. */
export type ProgressSize = (typeof progressSizes)[number];

/** The look vocabulary of the progress bar: `size` on the root. */
export const progressLook = {
  size: {
    attr: "data-size",
    slot: "root",
    values: progressSizes,
    default: "md",
    description:
      "The thickness of the bar: 0.25rem at sm, 0.5rem at md. Writes data-size. Omit it for the default.",
  },
} as const satisfies Record<string, LookContract<ProgressPart>>;

/** The max a progress bar uses when `max` is omitted or invalid. */
const DEFAULT_MAX = 100;

/** The input of {@link progressAttrs}: the semantic props and the look prop `size`. */
export interface ProgressAttrsInput extends ProgressProps {
  /**
   * The thickness of the bar.
   * @default "md"
   */
  size?: ProgressSize | undefined;
}

/** What {@link resolveProgress} makes of a value and a max. */
export interface ResolvedProgress {
  /** `indeterminate` without a usable value, `complete` at `max`, otherwise `loading`. */
  state: ProgressDataState;
  /** The value clamped to the range from 0 to `max`, or `null` while indeterminate. */
  value: number | null;
  /** The usable `max`: the prop when it is a finite number greater than 0, else 100. */
  max: number;
  /** The filled share of the track from 0 to 100, or `null` while indeterminate. */
  percent: number | null;
}

/**
 * Resolves the `value` and `max` of a progress bar into its state, a clamped value, and a
 * percentage. This is the single place that decides what bad input means:
 *
 * - `value` is `null`, `undefined`, or not a finite number (`NaN`, `Infinity`): indeterminate.
 * - `max` is not a finite number greater than 0: indeterminate, and `max` reads as 100.
 * - Otherwise `value` is clamped to the range from 0 to `max`; `max` itself is `complete`.
 *
 * @example
 * ```ts
 * resolveProgress({ value: 120, max: 100 });
 * // { state: "complete", value: 100, max: 100, percent: 100 }
 * resolveProgress({ value: 3, max: 0 });
 * // { state: "indeterminate", value: null, max: 100, percent: null }
 * ```
 */
export function resolveProgress({ value, max }: ProgressProps = {}): ResolvedProgress {
  const validMax =
    max === undefined || (typeof max === "number" && Number.isFinite(max) && max > 0);
  const usableMax = max !== undefined && validMax ? max : DEFAULT_MAX;
  if (!validMax || typeof value !== "number" || !Number.isFinite(value)) {
    return { state: "indeterminate", value: null, max: usableMax, percent: null };
  }
  const clamped = Math.min(Math.max(value, 0), usableMax);
  // Two decimals are finer than a pixel on any track, and keep 1 / 3 out of the DOM as
  // `33.33333333333333%`.
  const percent = Math.round((clamped / usableMax) * 10000) / 100;
  return {
    state: clamped >= usableMax ? "complete" : "loading",
    value: clamped,
    max: usableMax,
    percent,
  };
}

/** The attributes {@link progressAttrs} writes on the root. */
export interface ProgressAttrs extends AnatomyPartAttrs {
  /** The thickness, present when `size` was passed. */
  "data-size"?: ProgressSize;
  role: "progressbar";
  "aria-valuemin": 0;
  "aria-valuemax": number;
  /** The clamped value; absent while indeterminate. */
  "aria-valuenow"?: number;
  "data-state": ProgressDataState;
  /** The clamped value as text; absent while indeterminate. */
  "data-value"?: string;
  "data-max": string;
  /** The `--kimak-progress-value` variable; absent while indeterminate. */
  style?: { "--kimak-progress-value": string };
}

const rootLookAttrs = /* @__PURE__ */ createPartAttrs(progressAnatomy.root, progressLook);

/**
 * Computes everything a progress root carries: the anatomy attrs and `data-size`, the role and
 * `aria-value*` attributes, `data-state`, `data-value`, `data-max`, and the
 * `--kimak-progress-value` variable (as a `style` object) that the recipe sizes the indicator
 * with. The helper owns the defaults and the clamping, so every framework renders the same
 * semantics; sugar passes its props through untouched.
 *
 * While the bar is indeterminate, `aria-valuenow`, `data-value`, and the variable are left out.
 * The accessible name (`aria-label` or `aria-labelledby`) and `aria-valuetext` are the
 * consumer's: spread the result before the consumer's attributes.
 *
 * @example
 * ```ts
 * progressAttrs({ value: 42 });
 * // { "data-scope": "progress", "data-slot": "root", role: "progressbar",
 * //   "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": 42,
 * //   "data-state": "loading", "data-value": "42", "data-max": "100",
 * //   style: { "--kimak-progress-value": "42%" } }
 * ```
 */
export function progressAttrs({ value, max, size }: ProgressAttrsInput = {}): ProgressAttrs {
  const resolved = resolveProgress({ value, max });
  const attrs: ProgressAttrs = {
    ...rootLookAttrs({ size }),
    role: "progressbar",
    "aria-valuemin": 0,
    "aria-valuemax": resolved.max,
    "data-state": resolved.state,
    "data-max": String(resolved.max),
  };
  if (resolved.value !== null && resolved.percent !== null) {
    attrs["aria-valuenow"] = resolved.value;
    attrs["data-value"] = String(resolved.value);
    attrs.style = { "--kimak-progress-value": `${resolved.percent}%` };
  }
  return attrs;
}

/** Anatomy attrs for the progress indicator, the filled part inside the root. */
export const progressIndicatorAttrs = /* @__PURE__ */ createPartAttrs(progressAnatomy.indicator);
