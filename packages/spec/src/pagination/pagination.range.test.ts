import { describe, expect, it } from "vitest";
import { getPaginationRange, type PaginationRangeItem } from "./pagination.range.js";

const E = "start-ellipsis";
const F = "end-ellipsis";

describe("getPaginationRange", () => {
  it.each([
    [1, [1, 2, 3, 4, 5, F, 10]],
    [2, [1, 2, 3, 4, 5, F, 10]],
    [3, [1, 2, 3, 4, 5, F, 10]],
    [4, [1, 2, 3, 4, 5, F, 10]],
    [5, [1, E, 4, 5, 6, F, 10]],
    [6, [1, E, 5, 6, 7, F, 10]],
    [7, [1, E, 6, 7, 8, 9, 10]],
    [8, [1, E, 6, 7, 8, 9, 10]],
    [10, [1, E, 6, 7, 8, 9, 10]],
  ] as const)("shows page %i of 10 with one sibling and one boundary", (page, expected) => {
    expect(getPaginationRange({ page, pageCount: 10 })).toEqual(expected);
  });

  it("shows every page when they fit without an ellipsis", () => {
    expect(getPaginationRange({ page: 4, pageCount: 7 })).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(getPaginationRange({ page: 1, pageCount: 1 })).toEqual([1]);
    expect(getPaginationRange({ page: 2, pageCount: 2 })).toEqual([1, 2]);
  });

  it("returns an empty range when there are no pages", () => {
    expect(getPaginationRange({ page: 1, pageCount: 0 })).toEqual([]);
    expect(getPaginationRange({ page: 1, pageCount: -3 })).toEqual([]);
    expect(getPaginationRange({ page: 1, pageCount: Number.NaN })).toEqual([]);
  });

  it("widens the window with siblingCount and the edges with boundaryCount", () => {
    expect(getPaginationRange({ page: 10, pageCount: 20, siblingCount: 2 })).toEqual([
      1,
      E,
      8,
      9,
      10,
      11,
      12,
      F,
      20,
    ]);
    expect(getPaginationRange({ page: 10, pageCount: 20, boundaryCount: 2 })).toEqual([
      1,
      2,
      E,
      9,
      10,
      11,
      F,
      19,
      20,
    ]);
  });

  it("shows only the current page between ellipses with no siblings", () => {
    expect(getPaginationRange({ page: 5, pageCount: 10, siblingCount: 0 })).toEqual([
      1,
      E,
      5,
      F,
      10,
    ]);
  });

  it("drops the edge pages with no boundary", () => {
    expect(getPaginationRange({ page: 5, pageCount: 10, boundaryCount: 0 })).toEqual([
      E,
      4,
      5,
      6,
      F,
    ]);
    expect(getPaginationRange({ page: 1, pageCount: 10, boundaryCount: 0 })).toEqual([
      1,
      2,
      3,
      4,
      F,
    ]);
  });

  it("clamps the page and rounds the counts down", () => {
    expect(getPaginationRange({ page: 99, pageCount: 10 })).toEqual(
      getPaginationRange({ page: 10, pageCount: 10 }),
    );
    expect(getPaginationRange({ page: -2, pageCount: 10 })).toEqual(
      getPaginationRange({ page: 1, pageCount: 10 }),
    );
    expect(getPaginationRange({ page: 5.7, pageCount: 10.9, siblingCount: 1.5 })).toEqual(
      getPaginationRange({ page: 5, pageCount: 10, siblingCount: 1 }),
    );
    expect(getPaginationRange({ page: 5, pageCount: 10, siblingCount: -1 })).toEqual(
      getPaginationRange({ page: 5, pageCount: 10, siblingCount: 0 }),
    );
  });

  it("keeps its invariants for every page, count, and setting", () => {
    const failures: string[] = [];
    for (let pageCount = 1; pageCount <= 30; pageCount++) {
      for (let siblingCount = 0; siblingCount <= 3; siblingCount++) {
        for (let boundaryCount = 0; boundaryCount <= 3; boundaryCount++) {
          const slots = 2 * boundaryCount + 2 * siblingCount + 3;
          for (let page = 1; page <= pageCount; page++) {
            const items = getPaginationRange({ page, pageCount, siblingCount, boundaryCount });
            const fail = (rule: string) =>
              failures.push(
                `${rule}: ${JSON.stringify({ page, pageCount, siblingCount, boundaryCount })}`,
              );
            const pages = items.filter((item): item is number => typeof item === "number");

            if (!pages.includes(page)) fail("shows the current page");
            if (items.length !== Math.min(pageCount, slots)) fail("has a constant length");
            if (new Set(items).size !== items.length) fail("has unique entries");
            if (pages.some((value, index) => index > 0 && value <= (pages[index - 1] ?? 0))) {
              fail("is sorted");
            }
            for (let edge = 1; edge <= Math.min(boundaryCount, pageCount); edge++) {
              if (!pages.includes(edge) || !pages.includes(pageCount - edge + 1)) {
                fail("shows the boundary pages");
              }
            }
            items.forEach((item: PaginationRangeItem, index) => {
              if (typeof item === "number") return;
              const before = index === 0 ? 0 : (items[index - 1] as number);
              const after =
                index === items.length - 1 ? pageCount + 1 : (items[index + 1] as number);
              if (after - before - 1 < 2) fail("never hides a single page behind an ellipsis");
            });
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });
});
