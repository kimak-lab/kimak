import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTypeahead, isTypeaheadEvent, type TypeaheadItem } from "./typeahead.js";

function items(...labels: string[]): TypeaheadItem[] {
  return labels.map((label) => ({ value: label.trim().toLowerCase(), label }));
}

describe("createTypeahead", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const fruits = items("Apple", "Banana", "Blueberry", "Cherry", "Bluebell");

  it("moves to the first item whose label starts with the typed character", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("b", fruits, null)).toBe("banana");
  });

  it("starts after current for a single character", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("b", fruits, "apple")).toBe("banana");
    typeahead.reset();
    expect(typeahead.search("b", fruits, "banana")).toBe("blueberry");
    typeahead.reset();
    expect(typeahead.search("b", fruits, "bluebell")).toBe("banana");
  });

  it("cycles through matches when the same character repeats", () => {
    const typeahead = createTypeahead();
    let current: string | null = "apple";
    const visited: (string | null)[] = [];
    for (let press = 0; press < 4; press++) {
      current = typeahead.search("b", fruits, current);
      visited.push(current);
    }
    expect(visited).toEqual(["banana", "blueberry", "bluebell", "banana"]);
  });

  it("returns current when it is the only item that starts with a repeated character", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("c", fruits, "cherry")).toBe("cherry");
    expect(typeahead.search("c", fruits, "cherry")).toBe("cherry");
  });

  it("matches a multi-character query", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("b", fruits, null)).toBe("banana");
    expect(typeahead.search("l", fruits, "banana")).toBe("blueberry");
    expect(typeahead.search("u", fruits, "blueberry")).toBe("blueberry");
    expect(typeahead.search("e", fruits, "blueberry")).toBe("blueberry");
    expect(typeahead.search("b", fruits, "blueberry")).toBe("blueberry");
    expect(typeahead.search("e", fruits, "blueberry")).toBe("blueberry");
    expect(typeahead.search("l", fruits, "blueberry")).toBe("bluebell");
  });

  it("keeps current when a longer query still matches it", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("b", fruits, "apple")).toBe("banana");
    expect(typeahead.search("l", fruits, "banana")).toBe("blueberry");
    // "blu" matches both Blueberry and Bluebell; stay on Blueberry.
    expect(typeahead.search("u", fruits, "blueberry")).toBe("blueberry");
  });

  it("searches from the start of the list for a longer query with no current", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("b", fruits, null)).toBe("banana");
    expect(typeahead.search("l", fruits, null)).toBe("blueberry");
  });

  it("returns null when nothing matches and keeps the query", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("z", fruits, "apple")).toBeNull();
    expect(typeahead.isActive()).toBe(true);
    expect(typeahead.search("a", fruits, "apple")).toBeNull();
  });

  it("returns null for an empty list", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("a", [], null)).toBeNull();
  });

  it("matches case-insensitively in both directions", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("B", fruits, null)).toBe("banana");
    typeahead.reset();
    const upper = items("ALPHA", "BETA");
    expect(typeahead.search("b", upper, null)).toBe("beta");
  });

  it("ignores leading whitespace in labels", () => {
    const typeahead = createTypeahead();
    const padded = items("  Alpha", "\n\tBeta", " Gamma");
    expect(typeahead.search("b", padded, null)).toBe("beta");
    expect(typeahead.search("e", padded, "beta")).toBe("beta");
  });

  it("matches labels that contain spaces once a query is active", () => {
    const typeahead = createTypeahead();
    const cities = items("New Orleans", "New York", "Newark");
    expect(typeahead.search("n", cities, null)).toBe("new orleans");
    expect(typeahead.search("e", cities, "new orleans")).toBe("new orleans");
    expect(typeahead.search("w", cities, "new orleans")).toBe("new orleans");
    expect(typeahead.search(" ", cities, "new orleans")).toBe("new orleans");
    expect(typeahead.search("y", cities, "new orleans")).toBe("new york");
  });

  it("starts a new query after the default 500 ms timeout", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("b", fruits, null)).toBe("banana");
    vi.advanceTimersByTime(499);
    expect(typeahead.isActive()).toBe(true);
    expect(typeahead.search("l", fruits, "banana")).toBe("blueberry");
    // Each key restarts the timer.
    vi.advanceTimersByTime(499);
    expect(typeahead.isActive()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(typeahead.isActive()).toBe(false);
    expect(typeahead.search("c", fruits, "blueberry")).toBe("cherry");
  });

  it("honors a custom timeout", () => {
    const typeahead = createTypeahead({ timeout: 100 });
    typeahead.search("b", fruits, null);
    vi.advanceTimersByTime(99);
    expect(typeahead.isActive()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(typeahead.isActive()).toBe(false);
  });

  it("treats a character after the timeout as a fresh single-character search", () => {
    const typeahead = createTypeahead();
    expect(typeahead.search("b", fruits, null)).toBe("banana");
    vi.advanceTimersByTime(500);
    // Without the reset, "bl" would land on Blueberry; fresh "l" matches nothing.
    expect(typeahead.search("l", fruits, "banana")).toBeNull();
  });

  it("reports activity and resets the query and timer", () => {
    const typeahead = createTypeahead();
    expect(typeahead.isActive()).toBe(false);
    typeahead.search("b", fruits, null);
    expect(typeahead.isActive()).toBe(true);
    typeahead.reset();
    expect(typeahead.isActive()).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
    expect(typeahead.search("l", fruits, null)).toBeNull();
  });

  it("keeps separate queries per instance", () => {
    const first = createTypeahead();
    const second = createTypeahead();
    first.search("b", fruits, null);
    expect(second.isActive()).toBe(false);
    expect(second.search("c", fruits, null)).toBe("cherry");
  });
});

describe("isTypeaheadEvent", () => {
  const event = (
    key: string,
    modifiers: Partial<Record<"ctrlKey" | "metaKey" | "altKey", boolean>> = {},
  ) => ({
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...modifiers,
  });

  it.each(["a", "Z", "7", "-", "é", "ß", "あ", "😀"])("accepts %j", (key) => {
    expect(isTypeaheadEvent(event(key))).toBe(true);
  });

  it.each(["Enter", "ArrowDown", "Tab", "Escape", "Shift", "Dead", "F1", "", " ", " "])(
    "rejects %j",
    (key) => {
      expect(isTypeaheadEvent(event(key))).toBe(false);
    },
  );

  it.each(["ctrlKey", "metaKey", "altKey"] as const)("rejects a character with %s", (modifier) => {
    expect(isTypeaheadEvent(event("a", { [modifier]: true }))).toBe(false);
  });

  it("accepts Shift, which only changes the character", () => {
    const shifted = { ...event("A"), shiftKey: true };
    expect(isTypeaheadEvent(shifted)).toBe(true);
  });
});
