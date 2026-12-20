import type { ComboboxItemData } from "@kimak/spec";

/** Options of {@link createComboboxFilter}. */
export interface ComboboxFilterOptions {
  /** The locale of the comparison (a BCP 47 tag). Defaults to the runtime's locale. */
  locale?: string;
  /**
   * Which differences between two texts count.
   *
   * - `"base"`: only the letters, so `e`, `é`, and `E` match.
   * - `"accent"`: the letters and their accents, so `é` does not match `e`, but `E` matches `e`.
   * - `"case"`: the letters and their case, so `E` does not match `e`, but `é` does.
   * - `"variant"`: everything, so only identical letters match.
   *
   * @default "base"
   */
  sensitivity?: "base" | "accent" | "case" | "variant";
}

/** The two matchers {@link createComboboxFilter} returns. */
export interface ComboboxFilter {
  /** Whether `label` contains `query` anywhere. An empty `query` matches every label. */
  contains: (label: string, query: string) => boolean;
  /** Whether `label` starts with `query`. An empty `query` matches every label. */
  startsWith: (label: string, query: string) => boolean;
}

/**
 * Creates the matchers a combobox list is usually filtered with. They compare with
 * `Intl.Collator`, so the text matches the way the user reads it: `é` matches `e` by default
 * (and `ß` matches `ß`, not `ss`), in the order the locale defines. Pure: no state, and the
 * matchers do not depend on `this`, so they can be passed around as they are.
 *
 * The combobox itself does not filter; call a matcher with the label of each option and
 * `api.inputValue` while `api.filtering` is true.
 *
 * @example
 * ```ts
 * const filter = createComboboxFilter({ locale: "fr" });
 * filter.contains("Crème brûlée", "brule"); // true
 * filter.startsWith("Crème brûlée", "brule"); // false
 * ```
 */
export function createComboboxFilter(options: ComboboxFilterOptions = {}): ComboboxFilter {
  const collator = new Intl.Collator(options.locale, {
    usage: "search",
    sensitivity: options.sensitivity ?? "base",
  });
  // Composed and decomposed forms of one letter (`é` and `e` + a combining accent) compare equal
  // in a collator, but not when the windows below cut them at different lengths.
  const prepare = (text: string) => text.normalize("NFC");

  const startsWith = (label: string, query: string): boolean => {
    if (query === "") return true;
    const text = prepare(label);
    const needle = prepare(query);
    if (needle.length > text.length) return false;
    return collator.compare(text.slice(0, needle.length), needle) === 0;
  };

  const contains = (label: string, query: string): boolean => {
    if (query === "") return true;
    const text = prepare(label);
    const needle = prepare(query);
    for (let start = 0; start + needle.length <= text.length; start += 1) {
      if (collator.compare(text.slice(start, start + needle.length), needle) === 0) return true;
    }
    return false;
  };

  return { contains, startsWith };
}

let defaultFilter: ComboboxFilter | undefined;

/**
 * The options whose label matches `query`, in their order. Pass one of the matchers of
 * {@link createComboboxFilter} (`filter.startsWith`) to change how they match; the default
 * matcher finds the query anywhere in the label, ignoring case and accents. An empty query keeps
 * every option. Options are not changed, and a disabled option that matches stays in the result.
 *
 * @example
 * ```ts
 * const items = [{ value: "cafe", label: "Café" }, { value: "tea", label: "Tea" }];
 * filterComboboxItems(items, "cafe"); // [{ value: "cafe", label: "Café" }]
 * ```
 */
export function filterComboboxItems<TItem extends Pick<ComboboxItemData, "label">>(
  items: readonly TItem[],
  query: string,
  filter?: (label: string, query: string) => boolean,
): TItem[] {
  const matches = filter ?? (defaultFilter ??= createComboboxFilter()).contains;
  return items.filter((item) => matches(item.label, query));
}
