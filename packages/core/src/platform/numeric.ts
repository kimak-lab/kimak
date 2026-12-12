/**
 * The most decimal places `Number.prototype.toFixed` accepts. Steps finer than this cannot be
 * rounded with it and are left to plain float arithmetic.
 */
const MAX_FIXED_DIGITS = 100;

/**
 * Restricts `value` to the inclusive range from `min` to `max`.
 *
 * An inverted range (`max < min`) has no valid value between its bounds, so it returns `min`.
 *
 * @example
 * clamp(12, 0, 10); // 10
 * clamp(-3, 0, 10); // 0
 */
export function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Converts `value` to its position in the range from `min` to `max`, as a percentage from 0 to
 * 100.
 *
 * Values outside the range are clamped first. An empty or inverted range (`max <= min`) returns
 * `0`, so a progress bar with nothing to measure renders empty instead of `NaN`.
 *
 * @example
 * getPercent(25, 0, 200); // 12.5
 */
export function getPercent(value: number, min: number, max: number): number {
  const range = max - min;
  if (!(range > 0)) return 0;
  return ((clamp(value, min, max) - min) / range) * 100;
}

/**
 * Converts a percentage from 0 to 100 back to a value in the range from `min` to `max`.
 *
 * The inverse of {@link getPercent}. `percent` is clamped to 0 to 100 first, so the result
 * never leaves the range. The result is not snapped; pass it to {@link snapToStep} for that.
 *
 * @example
 * getValueFromPercent(50, -10, 10); // 0
 */
export function getValueFromPercent(percent: number, min: number, max: number): number {
  if (max < min) return min;
  return min + ((max - min) * clamp(percent, 0, 100)) / 100;
}

/**
 * Counts the decimal places of `value`, including ones written in exponent notation.
 *
 * Used to round arithmetic results to the precision of a step. Non-finite values have no
 * decimals and return `0`.
 *
 * @example
 * getDecimalCount(0.25); // 2
 * getDecimalCount(1.5e-7); // 8
 * getDecimalCount(1e21); // 0
 */
export function getDecimalCount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  // `String()` switches to exponent notation below 1e-6 and from 1e21, so read both parts:
  // `1.5e-7` has 1 written decimal and moves the point 7 places further.
  const match = /(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(String(value));
  const fraction = match?.[1]?.length ?? 0;
  const exponent = Number(match?.[2] ?? 0);
  return Math.max(0, fraction - exponent);
}

/**
 * Snaps `value` to the nearest step counted from `min`, then clamps it to the range from `min`
 * to `max`.
 *
 * The result is rounded to the precision of `step` and `min`, so float error such as
 * `0.1 + 0.2` never reaches `aria-valuenow` or the DOM. When `max - min` is not a multiple of
 * `step`, `max` itself stays reachable through the clamp. A `step` that is not a positive
 * finite number disables snapping, and the value is only clamped.
 *
 * @example
 * snapToStep(0.30000000000000004, 0, 1, 0.1); // 0.3
 * snapToStep(7, 0, 10, 5); // 5
 */
export function snapToStep(value: number, min: number, max: number, step: number): number {
  if (!(step > 0) || !Number.isFinite(step)) return clamp(value, min, max);
  const snapped = min + Math.round((value - min) / step) * step;
  const precision = Math.min(
    Math.max(getDecimalCount(step), getDecimalCount(min)),
    MAX_FIXED_DIGITS,
  );
  // `+ 0` turns `-0` (from a tiny negative error rounded away, `"-0.0"`) into `0`, which would
  // otherwise print as "-0" in some formatters and fail `Object.is` comparisons.
  return clamp(Number(snapped.toFixed(precision)) + 0, min, max);
}
