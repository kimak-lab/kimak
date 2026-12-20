import { queryListItems, scrollListItemIntoView } from "../platform/list-navigation.js";
import type { DropdownMenuService } from "./dropdown-menu.machine.js";
import type { DropdownMenuEntry } from "./dropdown-menu.types.js";
import type { DropdownMenuVariant } from "./dropdown-menu.variant.js";

interface MenuSelectors {
  /** The content of the menu and the content of a submenu. */
  menu: string;
  /** Every part that is an item of a menu, the sub trigger included. */
  item: string;
}

const selectorCache = new WeakMap<DropdownMenuVariant, MenuSelectors>();

function getSelectors(variant: DropdownMenuVariant): MenuSelectors {
  let selectors = selectorCache.get(variant);
  if (!selectors) {
    const { anatomy } = variant;
    selectors = {
      menu: [anatomy.content.selector, anatomy["sub-content"].selector].join(", "),
      item: [
        anatomy.item.selector,
        anatomy["checkbox-item"].selector,
        anatomy["radio-item"].selector,
        anatomy["sub-trigger"].selector,
      ].join(", "),
    };
    selectorCache.set(variant, selectors);
  }
  return selectors;
}

/**
 * The enabled items of the menu mounted at `content`, in DOM order. The DOM is the source of
 * truth for the order. Items of a submenu are left out, whether its content is portalled to
 * `body` or rendered inside this one, because an item belongs to its closest menu content.
 */
export function queryMenuItems(
  content: HTMLElement | null | undefined,
  variant: DropdownMenuVariant,
): HTMLElement[] {
  const selectors = getSelectors(variant);
  return queryListItems(content, selectors.item, { rootSelector: selectors.menu });
}

/**
 * The item of the menu at `content` that contains `target`, or `null` when `target` is the
 * content itself, something that is not an item, or part of a submenu.
 */
export function getMenuItemOf(
  target: EventTarget | null | undefined,
  content: Element | null,
  variant: DropdownMenuVariant,
): HTMLElement | null {
  if (!(target instanceof Element) || !content) return null;
  const selectors = getSelectors(variant);
  const item = target.closest(selectors.item);
  if (!(item instanceof HTMLElement) || item.closest(selectors.menu) !== content) return null;
  return item;
}

/**
 * Whether the event comes from the menu that `currentTarget` is the content of, and not from a
 * submenu. A submenu's content is portalled out of its parent's DOM, but React still bubbles its
 * events through the parent's content; checking the closest menu content handles both.
 */
export function isOwnMenuEvent(
  event: { target?: EventTarget | null; currentTarget: EventTarget | null },
  variant: DropdownMenuVariant,
): boolean {
  const { target, currentTarget } = event;
  if (!(target instanceof Element) || !currentTarget) return false;
  return target.closest(getSelectors(variant).menu) === currentTarget;
}

/**
 * Moves focus to the content itself and clears the highlight. Used when the pointer leaves the
 * items: the menu keeps focus, so the keys still work, but nothing is highlighted.
 */
export function focusMenuContent(service: DropdownMenuService): void {
  service.refs.content?.focus({ preventScroll: true });
  service.send({ type: "HIGHLIGHT", id: null });
}

/**
 * Moves focus to what `entry` names: the content, or the first or last enabled item (the content
 * when there is none). Items take focus without `preventScroll`, so a long menu scrolls to them.
 */
export function focusMenuEntry(
  service: DropdownMenuService,
  variant: DropdownMenuVariant,
  entry: DropdownMenuEntry,
): void {
  const content = service.refs.content;
  if (!content || entry === "none") return;
  if (entry === "content") {
    content.focus({ preventScroll: true });
    return;
  }
  const items = queryMenuItems(content, variant);
  const target = entry === "first" ? items[0] : items[items.length - 1];
  if (target) target.focus();
  else content.focus({ preventScroll: true });
}

/**
 * Scrolls the highlighted item into view again, without moving focus. `trackDropdownMenu` calls
 * it once the menu has its measured size: the scroll that came with the focus found a content that
 * was not a scroll container yet. Does nothing while nothing is highlighted.
 */
export function scrollMenuEntryIntoView(
  service: DropdownMenuService,
  variant: DropdownMenuVariant,
): void {
  const { highlightedId } = service.getSnapshot().context;
  const content = service.refs.content;
  if (highlightedId === null || !content) return;
  scrollListItemIntoView(
    queryMenuItems(content, variant).find((item) => item.id === highlightedId),
  );
}
