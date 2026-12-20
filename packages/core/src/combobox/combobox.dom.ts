import { comboboxAnatomy } from "@kimak/spec";
import {
  findListItem,
  getListItemValue,
  queryListItems,
  scrollListItemIntoView,
} from "../platform/list-navigation.js";
import { getComboboxValue, isComboboxOpen, type ComboboxService } from "./combobox.machine.js";

/** The element that holds the items: the list, else the popup surface. */
export function getComboboxItemsRoot(service: ComboboxService): HTMLElement | null {
  return service.refs.list ?? service.refs.content ?? null;
}

/** The enabled items of the list, in DOM order. The DOM is the source of truth for the order. */
export function queryComboboxItems(root: ParentNode | null | undefined): HTMLElement[] {
  return queryListItems(root, comboboxAnatomy.item.selector);
}

/** The element of the item with `value` in the list, disabled or not, or `null`. */
export function findComboboxItem(
  service: ComboboxService,
  value: string | null,
): HTMLElement | null {
  if (value === null) return null;
  return findListItem(getComboboxItemsRoot(service), comboboxAnatomy.item.selector, value);
}

/** The value of an item element, read from its `data-value`. `""` for an element without one. */
export function getComboboxItemValue(item: Element | null | undefined): string {
  return item ? (getListItemValue(item) ?? "") : "";
}

/**
 * The text of an item: its `item-text` part, else everything inside the item. This is what the
 * input shows once the item is chosen, unless the item sets `textValue`.
 */
export function getComboboxItemText(item: Element): string {
  const text = item.querySelector(comboboxAnatomy["item-text"].selector) ?? item;
  return (text.textContent ?? "").trim();
}

/**
 * Reads the items of the list from the DOM and tells the machine in one batch: how many there
 * are, which drives `api.empty`, and their texts, so the input keeps showing the label of the
 * selected value after the list is gone. Disabled items count: one of them can be the selected
 * value.
 */
export function reportComboboxItems(service: ComboboxService): void {
  const root = getComboboxItemsRoot(service);
  if (!root) return;
  const entries: Array<[string, string]> = [];
  for (const item of root.querySelectorAll(comboboxAnatomy.item.selector)) {
    const value = getComboboxItemValue(item);
    if (value !== "") entries.push([value, getComboboxItemText(item)]);
  }
  service.send({ type: "ITEMS", count: entries.length, entries });
}

/**
 * Puts the highlight where the pending entry says, once the list has items to put it on. An
 * entry other than `auto` is used up once it was applied; `auto` stays until the user moves the
 * highlight, so a list that arrives later (a server answer) is highlighted too.
 */
export function applyComboboxEntry(service: ComboboxService): void {
  const { context, props } = service.getSnapshot();
  const { entry } = context;
  if (entry === null || !isComboboxOpen(context, props)) return;
  const items = queryComboboxItems(getComboboxItemsRoot(service));
  // The list may still be empty (an answer that has not come yet): wait for items.
  if (items.length === 0) return;

  let target: HTMLElement | undefined;
  if (entry === "auto") {
    target = items[0];
  } else {
    const selected = getComboboxValue(context, props);
    target = items.find((item) => selected.includes(getComboboxItemValue(item)));
    if (!target && entry === "first") target = items[0];
    if (!target && entry === "last") target = items[items.length - 1];
  }
  service.send({
    type: "HIGHLIGHT",
    value: target ? getComboboxItemValue(target) : null,
    source: "entry",
  });
}

/** Scrolls the highlighted item into view inside the list, so a long list follows the keys. */
export function scrollComboboxHighlightIntoView(service: ComboboxService): void {
  const { context } = service.getSnapshot();
  scrollListItemIntoView(findComboboxItem(service, context.highlightedValue));
}
