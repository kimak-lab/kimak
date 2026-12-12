const TABBABLE_SELECTOR = [
  "a[href]",
  "button",
  "input",
  "select",
  "textarea",
  "iframe",
  "summary",
  "audio[controls]",
  "video[controls]",
  "[tabindex]",
  "[contenteditable]",
].join(",");

const FORM_CONTROL_TAGS = new Set(["BUTTON", "INPUT", "SELECT", "TEXTAREA"]);

/**
 * Lists the elements a user can reach with Tab inside `container`, in DOM order.
 *
 * Skips elements that are disabled (natively or through a disabled
 * `fieldset`), `inert` or inside an inert ancestor, hidden with the `hidden`
 * attribute, `display: none`, or `visibility: hidden`, inside a closed
 * `details`, or carrying a negative `tabindex`. Styles are read through
 * `getComputedStyle` when the environment provides it. Of a named radio
 * group, only the checked radio is kept, or the first one when none is
 * checked.
 *
 * Positive `tabindex` values are treated as DOM order: the browser's
 * positive-tabindex ordering is not reproduced. Shadow roots are not entered.
 * The container itself is never part of the result.
 *
 * @example
 * ```ts
 * const [first] = getTabbables(dialog);
 * first?.focus();
 * ```
 */
export function getTabbables(container: HTMLElement): HTMLElement[] {
  const view = container.ownerDocument.defaultView;
  const getStyle =
    view && typeof view.getComputedStyle === "function"
      ? (element: Element) => view.getComputedStyle(element)
      : null;
  const hiddenCache = new Map<Element, boolean>();

  const candidates = [...container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)].filter(
    (element) =>
      isFocusableElement(element) &&
      getTabIndex(element) >= 0 &&
      !isDisabled(element) &&
      !element.closest("[inert]") &&
      !isHidden(element, getStyle, hiddenCache),
  );

  return filterRadioGroups(candidates);
}

/**
 * Focuses the first tabbable element inside `container`, or the container
 * itself when it holds none.
 *
 * The container should carry `tabindex="-1"` so the fallback can take focus.
 * The page does not scroll to the focused element.
 */
export function focusFirst(container: HTMLElement): void {
  const [first] = getTabbables(container);
  focusElement(first ?? container);
}

/** An element to focus, or a function that returns one when it is needed. */
export type FocusTarget = HTMLElement | null | (() => HTMLElement | null);

/** Options for {@link trackFocusScope}. */
export interface FocusScopeOptions {
  /**
   * Keeps Tab and Shift+Tab inside the container, cycling at the ends, and
   * moves focus back when it lands outside. With no tabbable element, focus
   * stays on the container.
   *
   * @default false
   */
  trap?: boolean;
  /**
   * What to focus when the scope activates. `null`, or a function that
   * returns `null`, falls back to the default: the first tabbable element,
   * else the container. `false` leaves focus where it is. Focus that is
   * already inside the container is never moved.
   *
   * @default the first tabbable element, else the container
   */
  initialFocus?: FocusTarget | false;
  /**
   * What to focus when the scope is cleaned up. `true` returns focus to the
   * element that had it on activation, if it is still in the document.
   * `false` or `null` skip the return. A function is evaluated at cleanup
   * time; returning `null` skips the return.
   *
   * Focus is returned only when it is inside the container or has fallen to
   * `body`, so focus the user moved elsewhere on purpose stays there.
   *
   * @default true
   */
  returnFocus?: FocusTarget | boolean;
}

interface FocusScope {
  container: HTMLElement;
  trap: boolean;
  /** Called when the scope becomes the top of the stack again. */
  resume: () => void;
}

/** Active scopes, oldest first. Only the last one enforces its trap. */
const scopeStack: FocusScope[] = [];

/**
 * Manages focus for a layer such as a dialog, popover, or menu while it is
 * active: initial focus, an optional Tab trap, and focus return.
 *
 * Scopes stack. Only the most recently activated scope enforces its trap;
 * activating another scope, trapping or not, pauses the ones below, and its
 * cleanup resumes the one below. This lets a portalled popover opened from
 * inside a modal dialog take focus without the dialog pulling it back.
 *
 * All focus moves use `preventScroll`.
 *
 * @returns A cleanup function that deactivates the scope and returns focus.
 *
 * @example
 * ```ts
 * const release = trackFocusScope(dialogContent, { trap: true });
 * // later, when the dialog closes
 * release();
 * ```
 */
export function trackFocusScope(
  container: HTMLElement,
  options: FocusScopeOptions = {},
): () => void {
  const { trap = false, initialFocus, returnFocus = true } = options;
  const doc = container.ownerDocument;
  const previouslyFocused = getActiveElement(doc);
  let lastFocused: HTMLElement | null = null;

  const isTop = () => scopeStack[scopeStack.length - 1] === scope;
  const isTrapping = () => trap && isTop();

  const restoreFocusInside = () => {
    if (lastFocused && lastFocused.isConnected && container.contains(lastFocused)) {
      focusElement(lastFocused);
    } else {
      focusFirst(container);
    }
  };

  const scope: FocusScope = {
    container,
    trap,
    resume: () => {
      if (!trap) return;
      if (!container.contains(doc.activeElement)) restoreFocusInside();
    },
  };
  scopeStack.push(scope);

  const onFocusIn = (event: FocusEvent) => {
    const target = event.target;
    if (target instanceof HTMLElement && container.contains(target)) {
      lastFocused = target;
      return;
    }
    if (isTrapping()) restoreFocusInside();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.defaultPrevented || !isTrapping()) return;

    const tabbables = getTabbables(container);
    const first = tabbables[0];
    const last = tabbables[tabbables.length - 1];
    if (!first || !last) {
      event.preventDefault();
      focusElement(container);
      return;
    }

    const focused = doc.activeElement;
    const inside = container.contains(focused);
    if (event.shiftKey && (!inside || focused === first || focused === container)) {
      event.preventDefault();
      focusElement(last);
    } else if (!event.shiftKey && (!inside || focused === last)) {
      event.preventDefault();
      focusElement(first);
    }
  };

  // Removing the focused element sends focus to `body` without a `focusin`
  // event, so a trap would otherwise lose focus silently.
  const MutationObserverCtor = doc.defaultView?.MutationObserver;
  const observer =
    trap && MutationObserverCtor
      ? new MutationObserverCtor(() => {
          if (!isTrapping()) return;
          const focused = doc.activeElement;
          if (!focused || focused === doc.body) focusElement(container);
        })
      : null;

  doc.addEventListener("focusin", onFocusIn);
  doc.addEventListener("keydown", onKeyDown);
  observer?.observe(container, { childList: true, subtree: true });

  if (previouslyFocused && container.contains(previouslyFocused)) {
    lastFocused = previouslyFocused;
  } else if (initialFocus !== false) {
    const target = resolveTarget(initialFocus);
    if (target) focusElement(target);
    else focusFirst(container);
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;

    doc.removeEventListener("focusin", onFocusIn);
    doc.removeEventListener("keydown", onKeyDown);
    observer?.disconnect();

    const wasTop = isTop();
    const index = scopeStack.lastIndexOf(scope);
    if (index >= 0) scopeStack.splice(index, 1);

    const target =
      returnFocus === true
        ? previouslyFocused
        : returnFocus === false
          ? null
          : resolveTarget(returnFocus);
    const current = doc.activeElement;
    const shouldReturnFocus = !current || current === doc.body || container.contains(current);
    if (target && target.isConnected && shouldReturnFocus) focusElement(target);

    if (wasTop) scopeStack[scopeStack.length - 1]?.resume();
  };
}

function resolveTarget(target: FocusTarget | undefined): HTMLElement | null {
  if (typeof target === "function") return target();
  return target ?? null;
}

function getActiveElement(doc: Document): HTMLElement | null {
  const active = doc.activeElement;
  if (!(active instanceof HTMLElement) || active === doc.body) return null;
  return active;
}

function focusElement(element: HTMLElement): void {
  element.focus({ preventScroll: true });
}

function getTabIndex(element: HTMLElement): number {
  const value = element.getAttribute("tabindex");
  if (value !== null) {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isNaN(parsed)) return parsed;
  }
  // Elements matched by the selector are focusable by default.
  return 0;
}

function isFocusableElement(element: HTMLElement): boolean {
  if (element.hasAttribute("tabindex")) return true;
  switch (element.tagName) {
    case "INPUT":
      return (element as HTMLInputElement).type !== "hidden";
    case "SUMMARY":
      return isDetailsSummary(element);
    case "A":
    case "AUDIO":
    case "VIDEO":
    case "BUTTON":
    case "SELECT":
    case "TEXTAREA":
    case "IFRAME":
      return true;
    default:
      return isContentEditable(element);
  }
}

function isContentEditable(element: HTMLElement): boolean {
  const value = element.getAttribute("contenteditable");
  return value === "" || value === "true" || value === "plaintext-only";
}

/** Only the first `summary` child of a `details` element is interactive. */
function isDetailsSummary(element: HTMLElement): boolean {
  const parent = element.parentElement;
  if (parent?.tagName !== "DETAILS") return false;
  return parent.querySelector(":scope > summary") === element;
}

function isDisabled(element: HTMLElement): boolean {
  if (!FORM_CONTROL_TAGS.has(element.tagName)) return false;
  if (element.hasAttribute("disabled")) return true;
  // A disabled fieldset disables its controls, except those in its first legend.
  const fieldset = element.closest("fieldset[disabled]");
  if (!fieldset) return false;
  const legend = fieldset.querySelector(":scope > legend");
  return !legend?.contains(element);
}

function isHidden(
  element: HTMLElement,
  getStyle: ((element: Element) => CSSStyleDeclaration) | null,
  cache: Map<Element, boolean>,
): boolean {
  // `visibility` inherits, so the element's own computed value covers its ancestors.
  if (getStyle && getStyle(element).visibility === "hidden") return true;

  for (
    let node: Element | null = element, child: Element | null = null;
    node;
    child = node, node = node.parentElement
  ) {
    const cached = cache.get(node);
    if (cached !== undefined) {
      if (cached) return true;
      // Closed `details` is per child, so it is checked even on a cached node.
    } else {
      const hidden =
        node.hasAttribute("hidden") || (getStyle !== null && getStyle(node).display === "none");
      cache.set(node, hidden);
      if (hidden) return true;
    }
    if (node.tagName === "DETAILS" && !node.hasAttribute("open") && child) {
      const summary = node.querySelector(":scope > summary");
      if (child !== summary) return true;
    }
  }
  return false;
}

function filterRadioGroups(candidates: HTMLElement[]): HTMLElement[] {
  const groups = new Map<string, HTMLInputElement[]>();
  const formKeys = new Map<HTMLFormElement, number>();
  const groupKey = (radio: HTMLInputElement) => {
    const form = radio.form;
    let formKey = 0;
    if (form) {
      formKey = formKeys.get(form) ?? formKeys.size + 1;
      formKeys.set(form, formKey);
    }
    return `${formKey}:${radio.name}`;
  };

  for (const element of candidates) {
    if (!isNamedRadio(element)) continue;
    const key = groupKey(element);
    const group = groups.get(key);
    if (group) group.push(element);
    else groups.set(key, [element]);
  }
  if (groups.size === 0) return candidates;

  const keep = new Set<HTMLElement>();
  for (const group of groups.values()) {
    const chosen = group.find((radio) => radio.checked) ?? group[0];
    if (chosen) keep.add(chosen);
  }
  return candidates.filter((element) => !isNamedRadio(element) || keep.has(element));
}

function isNamedRadio(element: HTMLElement): element is HTMLInputElement {
  return (
    element.tagName === "INPUT" &&
    (element as HTMLInputElement).type === "radio" &&
    (element as HTMLInputElement).name !== ""
  );
}
