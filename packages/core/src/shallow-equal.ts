/**
 * Returns whether two values are equal one level deep: the same value, or two arrays or two
 * plain objects whose entries are the same values (`Object.is`).
 *
 * Adapters use it as the default comparison of their selectors, so a selector may return a
 * fresh object or array on every call without updating its dependents when nothing in it
 * changed.
 *
 * @example
 * ```ts
 * shallowEqual({ selected: true }, { selected: true }); // true
 * shallowEqual({ item: {} }, { item: {} }); // false: one level only
 * ```
 */
export function shallowEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true;
  if (typeof left !== "object" || typeof right !== "object" || left === null || right === null) {
    return false;
  }

  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) {
      return false;
    }
    return left.every((value, index) => Object.is(value, right[index]));
  }

  const leftEntries = left as Record<string, unknown>;
  const rightEntries = right as Record<string, unknown>;
  const keys = Object.keys(leftEntries);
  if (keys.length !== Object.keys(rightEntries).length) return false;
  return keys.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(rightEntries, key) &&
      Object.is(leftEntries[key], rightEntries[key]),
  );
}
