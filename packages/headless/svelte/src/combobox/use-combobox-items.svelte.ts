import {
  filterComboboxItems,
  getComboboxInputValue,
  type ComboboxContext,
  type ComboboxItemData,
  type ComboboxProps as CoreComboboxProps,
  type Snapshot,
} from "@kimak/core";
import { tracked } from "../use-machine.svelte.js";
import { useComboboxService } from "./context.js";

type ComboboxSnapshot = Snapshot<ComboboxContext, CoreComboboxProps>;

/**
 * Decides whether an option matches what the user typed: `label` is the option's label and
 * `query` the text of the input. Use one of the matchers of `createComboboxFilter()`
 * (`filter.contains`, `filter.startsWith`) or your own.
 */
export type ComboboxItemFilter = (label: string, query: string) => boolean;

const NO_ITEMS: readonly ComboboxItemData[] = [];

const sameItems = (previous: readonly ComboboxItemData[], next: readonly ComboboxItemData[]) =>
  previous === next ||
  (previous.length === next.length && previous.every((item, index) => item === next[index]));

/**
 * Reads the visible options from a snapshot: `items` narrowed by the text of the input while the
 * combobox is `filtering`, all of `items` otherwise. A `null` filter shows every option always.
 *
 * The result is cached by what it was computed from (the `items` array, `filtering`, and the
 * text), because a selector runs on every notification, the arrow keys' included, and matching
 * a long list with a collator on each of them would be wasted work. A cache hit returns the same
 * array, and {@link useVisibleItems} keeps the previous array when the new one holds the same
 * options, so a keystroke that changes nothing visible invalidates nothing.
 */
function createVisibleItemsSelector(filter: ComboboxItemFilter | null | undefined) {
  let last:
    | {
        items: readonly ComboboxItemData[];
        filtering: boolean;
        query: string;
        result: readonly ComboboxItemData[];
      }
    | undefined;

  return (snapshot: ComboboxSnapshot): readonly ComboboxItemData[] => {
    const { context, props } = snapshot;
    const items = props.items ?? NO_ITEMS;
    const filtering = filter !== null && context.filtering;
    const query = filtering ? getComboboxInputValue(context, props) : "";
    if (last && last.items === items && last.filtering === filtering && last.query === query) {
      return last.result;
    }
    const result =
      filtering && query !== "" ? filterComboboxItems(items, query, filter ?? undefined) : items;
    last = { items, filtering, query, result };
    return result;
  };
}

/**
 * Follows the options the list should render, as a getter. Used by `ComboboxList` and by
 * {@link useComboboxItems}. A `$derived` is lazy: a list that has no `item` snippet never reads
 * the getter, so it does not follow the text. The filter is read inside the derived, so a change
 * of it recomputes the options.
 *
 * Call it during component initialisation.
 *
 * @param getFilter Reads the filter: `undefined` for the default, `null` for none.
 */
export function useVisibleItems(
  getFilter: () => ComboboxItemFilter | null | undefined,
): () => readonly ComboboxItemData[] {
  const service = useComboboxService();
  // One selector (and so one cache) per filter, replaced only when the filter changes.
  const selector = $derived(createVisibleItemsSelector(getFilter()));
  let previous: readonly ComboboxItemData[] | undefined;
  const visible = $derived.by(() => {
    const next = selector(tracked(service).getSnapshot());
    // The same options keep the same array, so what reads it is not invalidated.
    if (previous !== undefined && sameItems(previous, next)) return previous;
    previous = next;
    return next;
  });
  return () => visible;
}

/**
 * Returns a getter of the options to render, for a consumer who lays the list out themselves
 * (groups, a virtual list): the `items` of the root narrowed by the text of the input while the
 * combobox is `filtering`, and all of `items` while it is not (the list was opened without
 * typing, or an option was just chosen). Without `items` on the root it returns an empty array.
 *
 * The array keeps its identity while what it is made of does not change, so it can be a
 * dependency of a `$derived` or an `$effect`. It does not filter on its own state: the filtering
 * is the one the combobox reports, and markup that reads the getter updates only when the
 * visible options change.
 *
 * Pass a stable `filter`: the default finds the text anywhere in the label, ignoring case and
 * accents (`createComboboxFilter().contains`); `null` shows every option always, for `items`
 * that already come filtered from a server.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getItems = useComboboxItems();
 * </script>
 *
 * <ComboboxList aria-label="Fruits">
 *   {#each getItems() as item (item.value)}
 *     <ComboboxItem value={item.value}>{item.label}</ComboboxItem>
 *   {/each}
 * </ComboboxList>
 * ```
 */
export function useComboboxItems(
  filter?: ComboboxItemFilter | null,
): () => readonly ComboboxItemData[] {
  return useVisibleItems(() => filter);
}
