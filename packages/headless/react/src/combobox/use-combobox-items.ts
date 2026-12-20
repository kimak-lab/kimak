"use client";

import { useMemo } from "react";
import {
  filterComboboxItems,
  getComboboxInputValue,
  type ComboboxContext,
  type ComboboxItemData,
  type ComboboxProps as CoreComboboxProps,
  type Snapshot,
} from "@kimak/core";
import { useSelector } from "../use-selector.js";
import { useComboboxService } from "./context.js";

type ComboboxSnapshot = Snapshot<ComboboxContext, CoreComboboxProps>;

/**
 * Decides whether an option matches what the user typed: `label` is the option's label and
 * `query` the text of the input. Use one of the matchers of `createComboboxFilter()`
 * (`filter.contains`, `filter.startsWith`) or your own.
 */
export type ComboboxItemFilter = (label: string, query: string) => boolean;

const NO_ITEMS: readonly ComboboxItemData[] = [];

const selectNoItems = (): readonly ComboboxItemData[] => NO_ITEMS;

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
 * array, and `useSelector` keeps the previous array when the new one holds the same options, so
 * a keystroke that changes nothing visible re-renders nothing.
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
 * Subscribes to the options the list should render. Used by `ComboboxList` (only when its
 * children are an item renderer, so a list of elements does not follow the text) and by
 * {@link useComboboxItems}.
 */
export function useVisibleItems(
  filter: ComboboxItemFilter | null | undefined,
  enabled = true,
): readonly ComboboxItemData[] {
  const service = useComboboxService();
  const selector = useMemo(
    () => (enabled ? createVisibleItemsSelector(filter) : selectNoItems),
    [enabled, filter],
  );
  return useSelector(service, selector, sameItems);
}

/**
 * Returns the options to render, for a consumer who lays the list out themselves (groups, a
 * virtual list): the `items` of the root narrowed by the text of the input while the combobox
 * is `filtering`, and all of `items` while it is not (the list was opened without typing, or an
 * option was just chosen). Without `items` on the root it returns an empty array.
 *
 * The array keeps its identity while what it is made of does not change, so it can be a
 * dependency of a memo or an effect. It does not filter on its own state: the filtering is the
 * one the combobox reports, and the component that calls the hook re-renders only when the
 * visible options change.
 *
 * Pass a stable `filter`: a new function on every render recomputes the options on every
 * render. The default finds the text anywhere in the label, ignoring case and accents
 * (`createComboboxFilter().contains`); `null` shows every option always, for `items` that
 * already come filtered from a server.
 *
 * @example
 * ```tsx
 * function Fruits() {
 *   const items = useComboboxItems();
 *   return (
 *     <ComboboxList>
 *       {items.map((item) => (
 *         <ComboboxItem key={item.value} value={item.value}>{item.label}</ComboboxItem>
 *       ))}
 *     </ComboboxList>
 *   );
 * }
 * ```
 */
export function useComboboxItems(filter?: ComboboxItemFilter | null): readonly ComboboxItemData[] {
  return useVisibleItems(filter);
}
