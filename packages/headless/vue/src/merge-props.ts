import { mergeProps as mergeCoreProps, type Dict } from "@kimak/core";
import { normalizeClass, normalizeStyle } from "vue";

/**
 * Brings a prop bag's `class` and `style` into the shapes core's `mergeProps` can combine: a
 * class string and a style object.
 *
 * Vue normalizes those two on a component's `attrs`, but not inside a plain object a consumer
 * passes as a prop (`hiddenInputProps`, `positionerProps`). Without this, a style string would
 * replace a part's style object instead of extending it (dropping the hidden input's
 * visually-hidden styles, or a positioner's placement), and a class array or object would be
 * stringified.
 */
function normalizeBag(bag: object | undefined): object | undefined {
  if (!bag) return bag;
  const { class: className, style } = bag as Dict;
  const hasLooseClass = className != null && typeof className !== "string";
  const hasLooseStyle = typeof style === "string" || Array.isArray(style);
  if (!hasLooseClass && !hasLooseStyle) return bag;
  return {
    ...bag,
    ...(hasLooseClass ? { class: normalizeClass(className) } : null),
    // Wrapped in an array so Vue parses a style string into an object.
    ...(hasLooseStyle ? { style: normalizeStyle([style]) } : null),
  };
}

/**
 * Merges prop bags from left to right, the way a part merges the props from `connect()` with
 * the attributes a consumer passed. It is core's `mergeProps` (classes are joined, style
 * objects are merged, handlers both run, refs are composed, the last defined value wins), and
 * it also accepts every form Vue allows for `class` (string, array, object) and `style`
 * (string, object, array) in any bag.
 *
 * @example
 * ```ts
 * h("div", mergeProps(getApi().getPositionerProps(), props.positionerProps, attrs));
 * ```
 */
export function mergeProps(...bags: Array<object | undefined>): Dict {
  return mergeCoreProps(...bags.map(normalizeBag));
}
