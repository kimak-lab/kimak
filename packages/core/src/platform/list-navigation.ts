import { getLogicalNav } from "./direction.js";
import type { Direction } from "../types.js";

/**
 * The axis along which a list's arrow keys move the current item.
 *
 * `"horizontal"` uses ArrowLeft / ArrowRight, `"vertical"` uses ArrowUp /
 * ArrowDown, and `"both"` uses all four (for example a grid-less toolbar or a
 * menu that wraps visually).
 */
export type ListOrientation = "horizontal" | "vertical" | "both";

/**
 * A logical move through a list, independent of the key that caused it.
 *
 * `"pageNext"` and `"pagePrev"` jump by a page and never loop.
 */
export type ListMove = "first" | "last" | "next" | "prev" | "pageNext" | "pagePrev";

/**
 * The slice of a keyboard event {@link getListMove} reads: the key and the modifier flags.
 * A DOM `KeyboardEvent` and a framework's synthetic keyboard event both fit.
 */
export interface ListKeyEvent {
  /** `KeyboardEvent.key`, such as `"ArrowDown"`. */
  key: string;
  /** Alt (Option) is held. */
  altKey?: boolean;
  /** Control is held. */
  ctrlKey?: boolean;
  /** Meta (Command, Windows) is held. */
  metaKey?: boolean;
  /** Shift is held. */
  shiftKey?: boolean;
}

/** Options for {@link getListMove}. */
export interface ListKeyOptions {
  /**
   * Which arrow keys move through the list. Arrow keys outside this axis do not move.
   * @default "vertical"
   */
  orientation?: ListOrientation;
  /**
   * Reading direction. In `"rtl"`, ArrowLeft moves to the next item and ArrowRight to the previous one.
   * @default "ltr"
   */
  dir?: Direction;
  /**
   * Whether Home and End move to the first and last item.
   * @default true
   */
  homeEnd?: boolean;
  /**
   * Whether PageUp and PageDown move by a page.
   * @default false
   */
  pageKeys?: boolean;
  /**
   * Whether a key pressed with Shift still moves. Leave it off unless the list gives Shift a
   * meaning of its own and checks `shiftKey` itself (a multi-select listbox that extends the
   * selection with Shift + Arrow). Alt, Control, and Meta always cancel the move: those
   * combinations belong to the browser, the platform, or the app.
   * @default false
   */
  allowShift?: boolean;
}

/** Options for {@link getNextListValue} and {@link getNextListItem}. */
export interface ListNavigationOptions {
  /**
   * Whether `"next"` past the last item goes to the first, and `"prev"` before the first goes to the last.
   * Page moves never loop.
   * @default true
   */
  loop?: boolean;
  /**
   * How many items a page move skips. Values below 1 count as 1.
   * @default 10
   */
  pageSize?: number;
}

/** Options for {@link queryListItems} and {@link findListItem}. */
export interface ListQueryOptions {
  /**
   * The selector of the list's root element. When it is set, an item is kept only when the
   * closest ancestor matching it is the container itself, so the items of a nested list of the
   * same component (an accordion inside an accordion item) are left out.
   *
   * @example '[data-scope="accordion"][data-slot="root"]'
   */
  rootSelector?: string;
}

/**
 * Maps a key press to the list move it stands for.
 *
 * Pass the keyboard event, so a key pressed with Alt, Control, or Meta (or Shift, unless
 * `allowShift` is set) does not move. A bare key string has no modifiers.
 *
 * Pure: it looks at the key and the options only, so a machine can call it
 * from its reducer.
 *
 * @returns The move, or `null` when the key does not move through this list.
 *
 * @example
 * ```ts
 * onKeyDown: (event) => {
 *   const { props } = service.getSnapshot();
 *   const move = getListMove(event, { orientation: props.orientation, dir: props.dir });
 *   if (!move) return;
 *   event.preventDefault();
 *   // …move focus with getNextListItem
 * };
 * ```
 */
export function getListMove(
  event: string | ListKeyEvent,
  options: ListKeyOptions = {},
): ListMove | null {
  const {
    orientation = "vertical",
    dir = "ltr",
    homeEnd = true,
    pageKeys = false,
    allowShift = false,
  } = options;
  if (typeof event !== "string") {
    if (event.altKey || event.ctrlKey || event.metaKey) return null;
    if (event.shiftKey && !allowShift) return null;
  }
  const key = typeof event === "string" ? event : event.key;
  const horizontal = orientation === "horizontal" || orientation === "both";
  const vertical = orientation === "vertical" || orientation === "both";

  switch (key) {
    case "ArrowDown":
      return vertical ? "next" : null;
    case "ArrowUp":
      return vertical ? "prev" : null;
    case "ArrowLeft":
    case "ArrowRight":
      return horizontal ? getLogicalNav(key, dir) : null;
    case "Home":
      return homeEnd ? "first" : null;
    case "End":
      return homeEnd ? "last" : null;
    case "PageDown":
      return pageKeys ? "pageNext" : null;
    case "PageUp":
      return pageKeys ? "pagePrev" : null;
    default:
      return null;
  }
}

/**
 * The index a move lands on in a list of `length` items, from `index` (`-1` when there is no
 * current item). `-1` when the list is empty.
 */
function getNextListIndex(
  length: number,
  index: number,
  move: ListMove,
  options: ListNavigationOptions,
): number {
  const { loop = true, pageSize = 10 } = options;
  const lastIndex = length - 1;
  if (lastIndex < 0) return -1;
  const page = Math.max(1, Math.floor(pageSize));

  switch (move) {
    case "first":
      return 0;
    case "last":
      return lastIndex;
    case "next":
      if (index < 0) return 0;
      if (index < lastIndex) return index + 1;
      return loop ? 0 : lastIndex;
    case "prev":
      if (index < 0) return lastIndex;
      if (index > 0) return index - 1;
      return loop ? lastIndex : 0;
    case "pageNext":
      return index < 0 ? 0 : Math.min(index + page, lastIndex);
    case "pagePrev":
      return index < 0 ? lastIndex : Math.max(index - page, 0);
    default: {
      const unhandled: never = move;
      throw new Error(`[kimak] Unknown list move: ${String(unhandled)}`);
    }
  }
}

/**
 * Returns the value a list move lands on. Use it where the current item is a value rather than
 * the focused element, as in a listbox that highlights with `aria-activedescendant`; a list with
 * a roving tabindex uses {@link getNextListItem}.
 *
 * `values` are the enabled item values in order, usually read from the DOM
 * with {@link queryListItems} and {@link getListItemValue} when the key is
 * handled. When `current` is `null` or not in `values`, `"next"`, `"first"`,
 * and `"pageNext"` go to the first value, and `"prev"`, `"last"`, and
 * `"pagePrev"` go to the last. Without `loop`, moving past an end stays on
 * that end.
 *
 * @returns The value to move to, or `null` when `values` is empty.
 *
 * @example
 * ```ts
 * getNextListValue(["a", "b", "c"], "c", "next"); // "a"
 * getNextListValue(["a", "b", "c"], "c", "next", { loop: false }); // "c"
 * ```
 */
export function getNextListValue(
  values: readonly string[],
  current: string | null,
  move: ListMove,
  options: ListNavigationOptions = {},
): string | null {
  const index = current === null ? -1 : values.indexOf(current);
  return values[getNextListIndex(values.length, index, move, options)] ?? null;
}

/**
 * Returns the item a list move lands on, for a list with a roving tabindex: pass the enabled
 * items from {@link queryListItems} and the item that has focus.
 *
 * When `current` is not one of `items` (it is `null`, or the focused item is disabled),
 * `"next"`, `"first"`, and `"pageNext"` go to the first item, and `"prev"`, `"last"`, and
 * `"pagePrev"` go to the last. Without `loop`, moving past an end stays on that end.
 *
 * @returns The item to move to (possibly `current` itself), or `null` when `items` is empty.
 *
 * @example
 * ```ts
 * const items = queryListItems(service.refs.root, itemSelector, { rootSelector });
 * getNextListItem(items, event.currentTarget, move, { loop: props.loop })?.focus();
 * ```
 */
export function getNextListItem<TItem extends Element>(
  items: readonly TItem[],
  current: Element | null | undefined,
  move: ListMove,
  options: ListNavigationOptions = {},
): TItem | null {
  const index = items.findIndex((item) => item === current);
  return items[getNextListIndex(items.length, index, move, options)] ?? null;
}

/**
 * Returns the item Tab lands on when focus enters a list with a roving tabindex: the first item
 * for which `isActive` is true (the pressed, checked, or selected one), else the first item.
 *
 * Pass the enabled items from {@link queryListItems}, so a disabled active item is passed over.
 *
 * @returns The entry item, or `null` when `items` is empty.
 *
 * @example
 * ```ts
 * const { context, props } = service.getSnapshot();
 * const checked = props.value ?? context.value;
 * getListEntryItem(items, (item) => getListItemValue(item) === checked)?.focus();
 * ```
 */
export function getListEntryItem<TItem extends Element>(
  items: readonly TItem[],
  isActive?: (item: TItem) => boolean,
): TItem | null {
  return (isActive && items.find(isActive)) ?? items[0] ?? null;
}

/**
 * Whether a list item is disabled: it has `data-disabled`, `aria-disabled="true"`,
 * or is natively disabled (including through a disabled `<fieldset>`).
 */
function isListItemDisabled(item: Element): boolean {
  return (
    item.hasAttribute("data-disabled") ||
    item.getAttribute("aria-disabled") === "true" ||
    item.matches(":disabled")
  );
}

/** Whether `item` belongs to `container` rather than to a nested list inside it. */
function isOwnedBy(item: Element, container: ParentNode, rootSelector: string | undefined) {
  return rootSelector === undefined || item.closest(rootSelector) === container;
}

/**
 * Returns the enabled elements that match `selector` inside `container`, in DOM order.
 *
 * The DOM is the source of truth for item order, so dynamic lists work without
 * a registration step. An item is skipped when it has `data-disabled`,
 * `aria-disabled="true"`, or native `disabled`. `querySelectorAll` searches all
 * descendants: when lists of the same component can nest, pass the list's root
 * selector as `rootSelector` and pass the root as `container`, so only this
 * list's items are returned.
 *
 * @returns The enabled items, or an empty array when `container` is null.
 *
 * @example
 * ```ts
 * const items = queryListItems(service.refs.root, accordionAnatomy.trigger.selector, {
 *   rootSelector: accordionAnatomy.root.selector,
 * });
 * const values = items.map(getListItemValue);
 * ```
 */
export function queryListItems(
  container: ParentNode | null | undefined,
  selector: string,
  options: ListQueryOptions = {},
): HTMLElement[] {
  if (!container) return [];
  return [...container.querySelectorAll<HTMLElement>(selector)].filter(
    (item) => !isListItemDisabled(item) && isOwnedBy(item, container, options.rootSelector),
  );
}

/**
 * Returns the item's `data-value`, or `null` when it has none.
 *
 * @example
 * ```ts
 * const pressed = items.filter((item) => value.includes(getListItemValue(item) ?? ""));
 * ```
 */
export function getListItemValue(item: Element): string | null {
  return item.getAttribute("data-value");
}

/**
 * Returns the item inside `container` that matches `selector` and whose
 * `data-value` equals `value`, disabled or not. `rootSelector` leaves out the
 * items of nested lists, as in {@link queryListItems}.
 *
 * Values are compared in JavaScript instead of being interpolated into a
 * selector, so values with quotes, brackets, or backslashes are safe.
 *
 * @returns The item, or `null` when there is none or `container` is null.
 *
 * @example
 * ```ts
 * const option = findListItem(service.refs.content, selectAnatomy.item.selector, highlightedValue);
 * scrollListItemIntoView(option);
 * ```
 */
export function findListItem(
  container: ParentNode | null | undefined,
  selector: string,
  value: string,
  options: ListQueryOptions = {},
): HTMLElement | null {
  if (!container) return null;
  for (const item of container.querySelectorAll<HTMLElement>(selector)) {
    if (getListItemValue(item) === value && isOwnedBy(item, container, options.rootSelector)) {
      return item;
    }
  }
  return null;
}

/**
 * Scrolls `item` into view inside its scroll container with the nearest
 * alignment, so an item that is already visible does not move.
 *
 * Does nothing when `item` is null or the environment has no `scrollIntoView` (jsdom).
 *
 * @example
 * ```ts
 * scrollListItemIntoView(findListItem(service.refs.content, selectAnatomy.item.selector, value));
 * ```
 */
export function scrollListItemIntoView(item: Element | null | undefined): void {
  if (!item || typeof item.scrollIntoView !== "function") return;
  // "instant" rather than "auto": a page-level `scroll-behavior: smooth` would
  // otherwise animate every arrow key and lag behind fast keyboard repeat.
  item.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
}
