/** CSS variable set on the root element with the width of the hidden scrollbar. */
const SCROLLBAR_WIDTH_VAR = "--kimak-scrollbar-width";

interface InlineStyle {
  element: HTMLElement;
  /** The `style` attribute before the lock, or `null` when there was none. */
  attribute: string | null;
  /** The `style` attribute right after the lock was applied. */
  lockedAttribute: string | null;
  properties: Array<{ name: string; value: string; priority: string }>;
}

interface ScrollLock {
  count: number;
  restore: () => void;
}

const locks = new WeakMap<Document, ScrollLock>();

/**
 * Prevents the page from scrolling while at least one lock is held, for
 * example while a modal dialog is open.
 *
 * Locks are counted per document, so nested overlays do not unlock each
 * other. The first lock sets `overflow: hidden` on the root element and
 * compensates for the scrollbar it removes so the page does not shift: it
 * pads the body by the scrollbar width and sets `--kimak-scrollbar-width` on
 * the root element, which fixed-position elements can use as
 * `padding-inline-end: var(--kimak-scrollbar-width, 0px)`. There is no
 * compensation when the page has no scrollbar or `scrollbar-gutter: stable`
 * already reserves its space. The last unlock restores the inline styles
 * exactly as they were.
 *
 * @returns A function that releases this lock. Calling it again does nothing.
 *
 * @example
 * ```ts
 * const unlock = lockScroll(document);
 * // later, when the dialog closes
 * unlock();
 * ```
 */
export function lockScroll(doc: Document): () => void {
  const existing = locks.get(doc);
  if (existing) existing.count += 1;
  else locks.set(doc, { count: 1, restore: applyLock(doc) });

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const lock = locks.get(doc);
    if (!lock) return;
    lock.count -= 1;
    if (lock.count > 0) return;
    locks.delete(doc);
    lock.restore();
  };
}

function applyLock(doc: Document): () => void {
  const root = doc.documentElement;
  const body = doc.body;
  const view = doc.defaultView;
  const getStyle =
    view && typeof view.getComputedStyle === "function"
      ? (element: Element) => view.getComputedStyle(element)
      : null;

  // Read layout before writing styles: setting `overflow` removes the scrollbar.
  const scrollbarWidth = getScrollbarWidth(doc);
  const gutterReserved =
    getStyle !== null && getStyle(root).getPropertyValue("scrollbar-gutter").includes("stable");
  const compensate = scrollbarWidth > 0 && !gutterReserved;
  const bodyPadding = compensate && getStyle ? Number.parseFloat(getStyle(body).paddingRight) : 0;

  const saved = [
    saveInlineStyle(root, ["overflow", SCROLLBAR_WIDTH_VAR]),
    saveInlineStyle(body, ["padding-right"]),
  ];

  root.style.setProperty("overflow", "hidden");
  if (compensate) {
    root.style.setProperty(SCROLLBAR_WIDTH_VAR, `${scrollbarWidth}px`);
    const padding = (Number.isNaN(bodyPadding) ? 0 : bodyPadding) + scrollbarWidth;
    body.style.setProperty("padding-right", `${padding}px`);
  }

  for (const style of saved) style.lockedAttribute = style.element.getAttribute("style");

  return () => {
    for (const style of saved) restoreInlineStyle(style);
  };
}

function getScrollbarWidth(doc: Document): number {
  const view = doc.defaultView;
  const clientWidth = doc.documentElement.clientWidth;
  // Without layout (for example jsdom) the root reports no width at all.
  if (!view || clientWidth === 0) return 0;
  return Math.max(0, view.innerWidth - clientWidth);
}

function saveInlineStyle(element: HTMLElement, names: string[]): InlineStyle {
  return {
    element,
    attribute: element.getAttribute("style"),
    lockedAttribute: null,
    properties: names.map((name) => ({
      name,
      value: element.style.getPropertyValue(name),
      priority: element.style.getPropertyPriority(name),
    })),
  };
}

function restoreInlineStyle(style: InlineStyle): void {
  const { element, attribute, lockedAttribute, properties } = style;
  // Untouched since the lock: put the attribute back verbatim, keeping declaration order.
  if (element.getAttribute("style") === lockedAttribute) {
    if (attribute === null) element.removeAttribute("style");
    else element.setAttribute("style", attribute);
    return;
  }
  // Someone else changed the inline style meanwhile: restore only our properties.
  for (const { name, value, priority } of properties) {
    if (value) element.style.setProperty(name, value, priority);
    else element.style.removeProperty(name);
  }
  if (attribute === null && element.style.length === 0) element.removeAttribute("style");
}
