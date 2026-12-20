import { describe, expect, it } from "vitest";
import { createComboboxFilter, filterComboboxItems } from "./combobox.filter.js";

describe("createComboboxFilter", () => {
  const filter = createComboboxFilter();

  describe("contains", () => {
    it("finds the query anywhere in the label", () => {
      expect(filter.contains("Strawberry", "straw")).toBe(true);
      expect(filter.contains("Strawberry", "berry")).toBe(true);
      expect(filter.contains("Strawberry", "awb")).toBe(true);
      expect(filter.contains("Strawberry", "cherry")).toBe(false);
    });

    it("ignores case", () => {
      expect(filter.contains("Apple", "APPLE")).toBe(true);
      expect(filter.contains("apple", "AP")).toBe(true);
    });

    it("ignores accents in either direction by default", () => {
      expect(filter.contains("Café", "cafe")).toBe(true);
      expect(filter.contains("Cafe", "café")).toBe(true);
      expect(filter.contains("Crème brûlée", "brule")).toBe(true);
      expect(filter.contains("Zoë", "ZOE")).toBe(true);
    });

    it("treats composed and decomposed accents alike", () => {
      expect(filter.contains("Cafe\u0301", "café")).toBe(true);
      expect(filter.contains("Café", "cafe\u0301")).toBe(true);
      expect(filter.contains("Cafe\u0301", "cafe")).toBe(true);
    });

    it("matches every label for an empty query, even an empty label", () => {
      expect(filter.contains("Apple", "")).toBe(true);
      expect(filter.contains("", "")).toBe(true);
    });

    it("does not match a query that is longer than the label", () => {
      expect(filter.contains("Fig", "Figs")).toBe(false);
      expect(filter.contains("", "a")).toBe(false);
    });

    it("keeps spaces, which are part of what the user typed", () => {
      expect(filter.contains("Red apple", "d a")).toBe(true);
      expect(filter.contains("Redapple", "d a")).toBe(false);
    });
  });

  describe("startsWith", () => {
    it("matches the start of the label only", () => {
      expect(filter.startsWith("Strawberry", "straw")).toBe(true);
      expect(filter.startsWith("Strawberry", "berry")).toBe(false);
    });

    it("ignores case and accents by default", () => {
      expect(filter.startsWith("Éclair", "ecl")).toBe(true);
      expect(filter.startsWith("eclair", "ÉCL")).toBe(true);
    });

    it("matches every label for an empty query", () => {
      expect(filter.startsWith("Apple", "")).toBe(true);
      expect(filter.startsWith("", "")).toBe(true);
    });

    it("does not match a query that is longer than the label", () => {
      expect(filter.startsWith("Fig", "Figs")).toBe(false);
    });
  });

  describe("sensitivity", () => {
    it("tells accents apart with accent", () => {
      const accent = createComboboxFilter({ sensitivity: "accent" });
      expect(accent.contains("Café", "cafe")).toBe(false);
      expect(accent.contains("Café", "caf\u00e9")).toBe(true);
      expect(accent.contains("Café", "CAFÉ")).toBe(true);
    });

    it("tells case apart with case, and still ignores accents", () => {
      const letterCase = createComboboxFilter({ sensitivity: "case" });
      expect(letterCase.contains("Apple", "apple")).toBe(false);
      expect(letterCase.contains("Apple", "App")).toBe(true);
      expect(letterCase.contains("Café", "Cafe")).toBe(true);
    });

    it("tells everything apart with variant", () => {
      const variant = createComboboxFilter({ sensitivity: "variant" });
      expect(variant.startsWith("Apple", "apple")).toBe(false);
      expect(variant.startsWith("Café", "Cafe")).toBe(false);
      expect(variant.startsWith("Café", "Café")).toBe(true);
    });
  });

  it("compares by the rules of the locale", () => {
    // In Swedish `ä` is a letter of its own, which `a` does not match; in English it is an `a`
    // with a mark.
    const swedish = createComboboxFilter({ locale: "sv", sensitivity: "base" });
    const english = createComboboxFilter({ locale: "en", sensitivity: "base" });
    expect(swedish.contains("Äpple", "apple")).toBe(false);
    expect(english.contains("Äpple", "apple")).toBe(true);
  });

  it("has matchers that do not depend on this, so they can be passed around", () => {
    const { contains, startsWith } = createComboboxFilter();
    expect(["Apple", "Pear"].filter((label) => contains(label, "ea"))).toEqual(["Pear"]);
    expect(["Apple", "Pear"].filter((label) => startsWith(label, "ap"))).toEqual(["Apple"]);
  });
});

describe("filterComboboxItems", () => {
  const items = [
    { value: "cafe", label: "Café" },
    { value: "cacao", label: "Cacao", disabled: true },
    { value: "tea", label: "Tea" },
  ];

  it("keeps the options whose label contains the query, in order, as they were", () => {
    const result = filterComboboxItems(items, "CA");
    expect(result).toEqual([items[0], items[1]]);
    expect(result[0]).toBe(items[0]);
  });

  it("ignores accents and case", () => {
    expect(filterComboboxItems(items, "cafe")).toEqual([items[0]]);
    expect(filterComboboxItems(items, "TEA")).toEqual([items[2]]);
  });

  it("keeps every option for an empty query, as a new array", () => {
    const result = filterComboboxItems(items, "");
    expect(result).toEqual(items);
    expect(result).not.toBe(items);
  });

  it("returns nothing when no label matches", () => {
    expect(filterComboboxItems(items, "zzz")).toEqual([]);
  });

  it("takes any matcher in place of the default one", () => {
    const filter = createComboboxFilter();
    expect(filterComboboxItems(items, "a", filter.startsWith)).toEqual([]);
    expect(filterComboboxItems(items, "ca", filter.startsWith)).toEqual([items[0], items[1]]);
    expect(filterComboboxItems(items, "ea", (label, query) => label.endsWith(query))).toEqual([
      items[2],
    ]);
  });

  it("filters anything with a label, not only the options of the items prop", () => {
    const rows = [
      { label: "One", id: 1 },
      { label: "Two", id: 2 },
    ];
    expect(filterComboboxItems(rows, "tw")).toEqual([rows[1]]);
  });

  it("does not change the options it is given", () => {
    const snapshot = JSON.stringify(items);
    filterComboboxItems(items, "ca");
    expect(JSON.stringify(items)).toBe(snapshot);
  });
});
