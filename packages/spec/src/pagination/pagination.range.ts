/**
 * One entry of a pagination range: a page number, or the ellipsis that stands for the pages
 * skipped before (`"start-ellipsis"`) or after (`"end-ellipsis"`) the current page. The two
 * ellipses have different names so each entry can serve as a stable list key.
 */
export type PaginationRangeItem = number | "start-ellipsis" | "end-ellipsis";

/** The input of {@link getPaginationRange}. */
export interface PaginationRangeInput {
  /** The current page, counted from 1. Clamped to `1 … pageCount`. */
  page: number;
  /** The number of pages. `0` gives an empty range. */
  pageCount: number;
  /**
   * How many pages to show on each side of the current page.
   * @default 1
   */
  siblingCount?: number | undefined;
  /**
   * How many pages to always show at the start and at the end.
   * @default 1
   */
  boundaryCount?: number | undefined;
}

/** A whole number of at least 0, or `fallback` when `value` is not a finite number. */
function toCount(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback;
}

/** The whole numbers from `start` to `end`, both included; empty when `end < start`. */
function range(start: number, end: number): number[] {
  return end < start ? [] : Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

/**
 * Returns the page numbers and ellipses a pagination shows for the current page: the first
 * and last `boundaryCount` pages, `siblingCount` pages on each side of the current page, and an
 * ellipsis for each gap.
 *
 * - The result always has the same length once `pageCount` is large enough to need an
 *   ellipsis (`2 × boundaryCount + 2 × siblingCount + 3` entries), so the links do not shift as
 *   the reader moves through the pages.
 * - An ellipsis never stands for a single page: that page is shown instead.
 * - `page` is clamped to `1 … pageCount`; counts are rounded down, and negative counts are `0`.
 *
 * Pure, with no framework code: React, Vue, and Svelte call the same function.
 *
 * @example
 * ```ts
 * getPaginationRange({ page: 5, pageCount: 10 });
 * // [1, "start-ellipsis", 4, 5, 6, "end-ellipsis", 10]
 * getPaginationRange({ page: 1, pageCount: 10 });
 * // [1, 2, 3, 4, 5, "end-ellipsis", 10]
 * ```
 */
export function getPaginationRange(input: PaginationRangeInput): PaginationRangeItem[] {
  const count = toCount(input.pageCount, 0);
  if (count === 0) return [];
  const page = Math.min(Math.max(toCount(input.page, 1), 1), count);
  const siblings = toCount(input.siblingCount, 1);
  const boundaries = toCount(input.boundaryCount, 1);

  // Everything fits: the boundaries, both sibling windows, the current page, and the two slots
  // the ellipses would take.
  if (count <= 2 * boundaries + 2 * siblings + 3) return range(1, count);

  const startPages = range(1, boundaries);
  const endPages = range(count - boundaries + 1, count);

  // The sibling window keeps its full width near either end, so the range length stays
  // constant: it never starts before the slot after the start ellipsis, nor ends after the slot
  // before the end ellipsis.
  const windowStart = Math.max(
    Math.min(page - siblings, count - boundaries - 2 * siblings - 1),
    boundaries + 2,
  );
  const windowEnd = Math.min(
    Math.max(page + siblings, boundaries + 2 * siblings + 2),
    count - boundaries - 1,
  );

  // A gap of one page shows that page instead of an ellipsis.
  const startGap: PaginationRangeItem[] =
    windowStart > boundaries + 2 ? ["start-ellipsis"] : [boundaries + 1];
  const endGap: PaginationRangeItem[] =
    windowEnd < count - boundaries - 1 ? ["end-ellipsis"] : [count - boundaries];

  return [...startPages, ...startGap, ...range(windowStart, windowEnd), ...endGap, ...endPages];
}
