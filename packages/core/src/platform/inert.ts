/** Elements that are never marked: they render nothing or must keep announcing. */
const SKIPPED_TAGS = new Set(["SCRIPT", "STYLE", "LINK", "TEMPLATE", "META", "NOSCRIPT"]);

interface InertMark {
  count: number;
  inert: string | null;
  ariaHidden: string | null;
}

const marks = new WeakMap<Element, InertMark>();

/**
 * Makes everything outside `layer` unreachable for pointer, keyboard, and
 * assistive technology while a modal layer is open.
 *
 * Walks from `layer` up to `body` and, at each level, sets `inert` and
 * `aria-hidden="true"` on the siblings. `script`, `style`, `link`,
 * `template`, `meta`, and `noscript` elements and live regions (any element
 * with `aria-live`) are left alone, so announcements keep working.
 *
 * Calls nest: each element keeps a count of the layers that marked it and
 * gets its original `inert` and `aria-hidden` attributes back only when the
 * last of them releases it.
 *
 * Only the elements present at call time are marked. Elements added to the
 * document later, such as a popover portalled to `body` from inside the
 * modal, stay interactive on purpose.
 *
 * @returns A function that releases the marks of this call. Calling it again
 * does nothing.
 *
 * @example
 * ```ts
 * const release = markOthersInert(dialogPositioner);
 * // later, when the dialog closes
 * release();
 * ```
 */
export function markOthersInert(layer: HTMLElement): () => void {
  const body = layer.ownerDocument.body;
  if (!body || layer === body || !body.contains(layer)) return () => {};

  const marked: Element[] = [];
  let node: Element = layer;
  let parent = node.parentElement;
  while (node !== body && parent) {
    for (const sibling of parent.children) {
      if (sibling === node || shouldSkip(sibling)) continue;
      mark(sibling);
      marked.push(sibling);
    }
    node = parent;
    parent = node.parentElement;
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    for (const element of marked) unmark(element);
  };
}

function shouldSkip(element: Element): boolean {
  return SKIPPED_TAGS.has(element.tagName) || element.hasAttribute("aria-live");
}

function mark(element: Element): void {
  const existing = marks.get(element);
  if (existing) {
    existing.count += 1;
    return;
  }
  marks.set(element, {
    count: 1,
    inert: element.getAttribute("inert"),
    ariaHidden: element.getAttribute("aria-hidden"),
  });
  element.setAttribute("inert", "");
  element.setAttribute("aria-hidden", "true");
}

function unmark(element: Element): void {
  const existing = marks.get(element);
  if (!existing) return;
  existing.count -= 1;
  if (existing.count > 0) return;
  marks.delete(element);
  restoreAttribute(element, "inert", existing.inert);
  restoreAttribute(element, "aria-hidden", existing.ariaHidden);
}

function restoreAttribute(element: Element, name: string, value: string | null): void {
  if (value === null) element.removeAttribute(name);
  else element.setAttribute(name, value);
}
