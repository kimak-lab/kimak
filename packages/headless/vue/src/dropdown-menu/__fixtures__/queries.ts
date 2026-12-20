import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, nextTick, type Component, type VNodeChild } from "vue";

/** Options of the role queries. */
export interface RoleOptions {
  /** The accessible name the element must have. */
  name?: string;
  /** Also match elements hidden from the accessibility tree (an `aria-hidden` ancestor). */
  hidden?: boolean;
}

/**
 * The accessible name of an element, as far as the menu parts need it: `aria-label`, the text of
 * the elements `aria-labelledby` points at (hidden ones included, as in the accname algorithm),
 * else the text content without the `aria-hidden` descendants (an item indicator).
 */
export function accessibleName(element: Element): string {
  const label = element.getAttribute("aria-label");
  if (label) return label;
  const labelledBy = element.getAttribute("aria-labelledby");
  if (labelledBy) {
    return labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }
  const clone = element.cloneNode(true) as Element;
  for (const hidden of clone.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  return (clone.textContent ?? "").replace(/\s+/g, " ").trim();
}

/** Whether an `aria-hidden` ancestor (or the element itself) hides it from the accessibility tree. */
function isHiddenFromTree(element: Element): boolean {
  return element.closest('[aria-hidden="true"]') !== null;
}

/** Every element with this explicit role (and name) that is exposed to the accessibility tree. */
export function getAllByRole(
  role: string,
  { name, hidden = false }: RoleOptions = {},
): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(`[role="${role}"]`)).filter(
    (element) =>
      (hidden || !isHiddenFromTree(element)) &&
      (name === undefined || accessibleName(element) === name),
  );
}

/** The element with this role (and name), or `null`. Throws when several match. */
export function queryByRole(role: string, options: RoleOptions = {}): HTMLElement | null {
  const matches = getAllByRole(role, options);
  if (matches.length > 1) throw new Error(`Several elements have the role ${role}`);
  return matches[0] ?? null;
}

/** The element with this role (and name). Throws when there is none. */
export function getByRole(role: string, options: RoleOptions = {}): HTMLElement {
  const match = queryByRole(role, options);
  if (!match) {
    const names = getAllByRole(role, { hidden: options.hidden }).map(accessibleName);
    throw new Error(
      `No ${role} named ${JSON.stringify(options.name)}. Found: ${JSON.stringify(names)}`,
    );
  }
  return match;
}

/** The first element matching `selector` whose own text nodes read `text`. Throws when there is none. */
export function getByText(text: string, selector = "*"): HTMLElement {
  const ownText = (element: Element) =>
    Array.from(element.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent ?? "")
      .join("")
      .trim();
  const match = Array.from(document.querySelectorAll<HTMLElement>(selector)).find(
    (element) => ownText(element) === text,
  );
  if (!match) throw new Error(`No element ${selector} with the text ${text}`);
  return match;
}

/** A native button by its text, wherever it is in the document (the page behind a modal is hidden). */
export function getButton(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (element) => element.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

/** What `renderInto` returns. */
export interface Rendered {
  /** The element the component is mounted into. A modal menu makes it inert and `aria-hidden`. */
  container: HTMLElement;
  wrapper: VueWrapper;
  /** Unmounts the component. */
  unmount: () => void;
}

const mounted: Rendered[] = [];

/**
 * Mounts `component` into a fresh `<div>` of the body, the way a page holds an app. The element
 * is the page behind a modal menu, so tests can look at its `inert` and `aria-hidden`. Call
 * {@link unmountAll} after each test: an open menu holds a scroll lock and inert marks that the
 * next test must not inherit.
 */
export async function renderInto(
  component: Component,
  props: Record<string, unknown> = {},
): Promise<Rendered> {
  const container = document.createElement("div");
  document.body.append(container);
  const wrapper = mount(component, { props, attachTo: container });
  const rendered: Rendered = {
    container,
    wrapper: wrapper as VueWrapper,
    unmount: () => wrapper.unmount(),
  };
  mounted.push(rendered);
  await flushPromises();
  return rendered;
}

/** Mounts what `render` returns, for a test that builds its tree inline. */
export function renderTree(render: () => VNodeChild): Promise<Rendered> {
  return renderInto(defineComponent({ setup: () => render }));
}

/** Unmounts everything {@link renderInto} mounted. Unmounting twice is harmless. */
export function unmountAll(): void {
  for (const rendered of mounted.splice(0)) {
    try {
      rendered.unmount();
    } catch {
      // Already unmounted by the test.
    }
  }
}

/**
 * Lets Vue render what a change caused. Part ids that core learns from refs (`aria-labelledby`,
 * `aria-controls`) arrive one render after the part mounts, so one tick is not always enough.
 */
export async function settle(): Promise<void> {
  await nextTick();
  await nextTick();
}

/** Focuses an element the way a keyboard user arrives on it. */
export async function focus(element: HTMLElement): Promise<void> {
  element.focus();
  await settle();
}

/**
 * Dispatches a pointer event the way a browser does: a `PointerEvent` where jsdom has one, else
 * a `MouseEvent` of the same type. It carries the coordinates the menu's safe area reads.
 * `pointerleave` and `pointerenter` do not bubble.
 */
export function firePointer(
  element: Element,
  type: "pointermove" | "pointerleave" | "pointerenter",
  coords: { clientX?: number; clientY?: number } = {},
): void {
  const Event_ = typeof PointerEvent === "function" ? PointerEvent : MouseEvent;
  element.dispatchEvent(
    new Event_(type, { bubbles: type === "pointermove", cancelable: true, ...coords }),
  );
}
