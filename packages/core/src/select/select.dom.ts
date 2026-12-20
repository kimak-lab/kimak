import { selectAnatomy } from "@kimak/spec";
import {
  findListItem,
  queryListItems,
  scrollListItemIntoView,
} from "../platform/list-navigation.js";
import { getSelectValue } from "./select.machine.js";
import type { SelectService } from "./select.machine.js";
import type { SelectEntry } from "./select.types.js";

/** The enabled items of the list mounted at `content`, in DOM order. The DOM is the source of truth. */
export function querySelectItems(content: HTMLElement | null | undefined): HTMLElement[] {
  return queryListItems(content, selectAnatomy.item.selector);
}

/** The item of the list at `content` that contains `target`, or `null` when `target` is none. */
export function getSelectItemOf(
  target: EventTarget | null | undefined,
  content: Element | null,
): HTMLElement | null {
  if (!(target instanceof Element) || !content) return null;
  const item = target.closest(selectAnatomy.item.selector);
  return item instanceof HTMLElement && content.contains(item) ? item : null;
}

/** The value of an item element, read from its `data-value`. `""` for an element without one. */
export function getSelectItemValue(item: Element | null | undefined): string {
  return item?.getAttribute("data-value") ?? "";
}

/**
 * The text of an item: its `item-text` part, else everything inside the item. This is what the
 * trigger shows for the item and what typeahead matches unless the item sets `textValue`.
 */
export function getSelectItemText(item: Element): string {
  const text = item.querySelector(selectAnatomy["item-text"].selector) ?? item;
  return (text.textContent ?? "").trim();
}

/**
 * Moves focus to the content itself and clears the highlight. Used when the pointer leaves the
 * items: the list keeps focus, so the keys still work, but nothing is highlighted.
 */
export function focusSelectContent(service: SelectService): void {
  service.refs.content?.focus({ preventScroll: true });
  service.send({ type: "HIGHLIGHT", value: null });
}

/**
 * Moves focus into the list: the selected item when there is an enabled one, else what `entry`
 * names (the content, or the first or last enabled item; the content when there is none). The
 * item is scrolled into view, so a long list opens at the selection.
 */
export function focusSelectEntry(service: SelectService, entry: SelectEntry): void {
  const content = service.refs.content;
  if (!content) return;
  const { context, props } = service.getSnapshot();
  const items = querySelectItems(content);
  const selected = getSelectValue(context, props);
  const target =
    (selected !== "" && items.find((item) => getSelectItemValue(item) === selected)) ||
    (entry === "first" ? items[0] : entry === "last" ? items[items.length - 1] : undefined);
  if (!target) {
    content.focus({ preventScroll: true });
    return;
  }
  // Without `preventScroll`, so the list scrolls to the item; the explicit call covers the
  // browsers that scroll a focused element only when it is fully out of view.
  target.focus();
  scrollListItemIntoView(target);
}

/**
 * Scrolls the highlighted item into view again, without moving focus. `trackSelect` calls it once
 * the list has its measured size: the scroll that came with the focus found a content that was not
 * a scroll container yet. Does nothing while nothing is highlighted.
 */
export function scrollSelectEntryIntoView(service: SelectService): void {
  const { highlightedValue } = service.getSnapshot().context;
  if (highlightedValue === null) return;
  scrollListItemIntoView(
    findListItem(service.refs.content, selectAnatomy.item.selector, highlightedValue),
  );
}

/**
 * Reads the text of every mounted item from the DOM and tells the machine in one batch, so the
 * trigger keeps showing the label of the selected value after the list is gone. Disabled items
 * count: one of them can be the selected value.
 */
export function reportSelectItemTexts(service: SelectService): void {
  const content = service.refs.content;
  if (!content) return;
  const entries: Array<[string, string]> = [];
  for (const item of content.querySelectorAll(selectAnatomy.item.selector)) {
    const value = getSelectItemValue(item);
    if (value !== "") entries.push([value, getSelectItemText(item)]);
  }
  if (entries.length > 0) service.send({ type: "ITEM_TEXTS", entries });
}
