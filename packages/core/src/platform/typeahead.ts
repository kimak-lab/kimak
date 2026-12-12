/** An enabled list item as typeahead sees it. */
export interface TypeaheadItem {
  /** The item's value, returned when the item matches. */
  value: string;
  /** The text typed characters are matched against, usually the item's text content. */
  label: string;
}

/** Options for {@link createTypeahead}. */
export interface TypeaheadOptions {
  /**
   * Milliseconds without a key after which the query starts over.
   * @default 500
   */
  timeout?: number;
}

/** A typeahead session for one list, created by {@link createTypeahead}. */
export interface Typeahead {
  /**
   * Feeds one typed character and returns the value to move to.
   *
   * `items` are the enabled items in order. Matching is case-insensitive and
   * ignores leading whitespace in labels. Repeating one character cycles
   * through the items that start with it, beginning after `current`. A longer
   * query keeps `current` while it still matches.
   *
   * @returns The value to move to (which may be `current`), or `null` when no item matches.
   */
  search: (char: string, items: readonly TypeaheadItem[], current: string | null) => string | null;
  /**
   * Whether a query is in progress. While it is, Space extends the query
   * instead of activating the current item.
   */
  isActive: () => boolean;
  /** Clears the query and cancels the pending timeout. */
  reset: () => void;
}

/** The modifier and key fields {@link isTypeaheadEvent} reads from a keyboard event. */
export type TypeaheadKeyEvent = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">;

function normalizeLabel(label: string): string {
  return label.trimStart().toLowerCase();
}

/**
 * Creates a typeahead session: typing characters moves to the item whose
 * label starts with what was typed.
 *
 * The query accumulates until `timeout` ms pass without a key. Create one per
 * list, keep it outside machine context (it owns a timer), and call `reset()`
 * when the list closes or unmounts.
 *
 * @example
 * ```ts
 * const typeahead = createTypeahead();
 *
 * function onKeyDown(event: KeyboardEvent) {
 *   const extendsQuery = event.key === " " && typeahead.isActive();
 *   if (!isTypeaheadEvent(event) && !extendsQuery) return;
 *   const items = queryListItems(content, ITEM_SELECTOR).map((item) => ({
 *     value: getListItemValue(item) ?? "",
 *     label: item.textContent ?? "",
 *   }));
 *   if (extendsQuery) event.preventDefault();
 *   const next = typeahead.search(event.key, items, highlightedValue);
 *   if (next !== null) send({ type: "HIGHLIGHT", value: next });
 * }
 * ```
 */
export function createTypeahead(options: TypeaheadOptions = {}): Typeahead {
  const { timeout = 500 } = options;
  let query = "";
  let timer: ReturnType<typeof setTimeout> | undefined;

  const clearTimer = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };

  const reset = () => {
    clearTimer();
    query = "";
  };

  const search: Typeahead["search"] = (char, items, current) => {
    clearTimer();
    query += char.toLowerCase();
    timer = setTimeout(reset, timeout);

    // "aaa" means "cycle through the items starting with a", not "find a label
    // starting with aaa" (WAI-ARIA APG listbox and menu typeahead).
    const chars = [...query];
    const first = chars[0] ?? "";
    const isRepeated = chars.length > 1 && chars.every((part) => part === first);
    const needle = isRepeated ? first : query;

    const currentIndex = current === null ? -1 : items.findIndex((item) => item.value === current);
    // A single character starts after `current` so repeated presses advance.
    // A longer query starts at `current`, so adding a letter does not leave an
    // item that still matches.
    const startsAfterCurrent = isRepeated || chars.length === 1;
    const start = currentIndex < 0 ? 0 : startsAfterCurrent ? currentIndex + 1 : currentIndex;

    for (let offset = 0; offset < items.length; offset++) {
      const item = items[(start + offset) % items.length];
      if (item && normalizeLabel(item.label).startsWith(needle)) return item.value;
    }
    return null;
  };

  return {
    search,
    isActive: () => query !== "",
    reset,
  };
}

/**
 * Whether a key event types a character that should go to typeahead: a single
 * printable, non-whitespace character with no Ctrl, Meta, or Alt held. Shift
 * is allowed.
 *
 * Space returns `false`. It belongs to typeahead only while a query is in
 * progress, which the caller checks with `typeahead.isActive()`; otherwise
 * Space activates the current item.
 *
 * @example
 * ```ts
 * if (isTypeaheadEvent(event) || (event.key === " " && typeahead.isActive())) {
 *   typeahead.search(event.key, items, current);
 * }
 * ```
 */
export function isTypeaheadEvent(event: TypeaheadKeyEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  // Named keys ("Enter", "ArrowDown", "Dead") are longer than one code point;
  // counting code points keeps astral characters such as emoji printable.
  return /^\S$/u.test(event.key);
}
