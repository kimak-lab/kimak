import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, nextTick, type Component, type VNodeChild } from "vue";

/**
 * The accessible name of an element, as far as the menu parts need it: `aria-label`, the text of
 * the elements `aria-labelledby` points at, else the text content without the `aria-hidden`
 * descendants (an item indicator). The Vue packages have no DOM Testing Library, so role queries
 * are written here.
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

/** Every element with this explicit role (and name) that no `aria-hidden` ancestor hides. */
export function getAllByRole(role: string, name?: string): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(`[role="${role}"]`)).filter(
    (element) =>
      element.closest('[aria-hidden="true"]') === null &&
      (name === undefined || accessibleName(element) === name),
  );
}

/** The element with this role (and name), or `null`. */
export function queryByRole(role: string, name?: string): HTMLElement | null {
  const matches = getAllByRole(role, name);
  if (matches.length > 1) throw new Error(`Several elements have the role ${role}`);
  return matches[0] ?? null;
}

/** The element with this role (and name). Throws when there is none. */
export function getByRole(role: string, name?: string): HTMLElement {
  const match = queryByRole(role, name);
  if (!match) {
    const names = getAllByRole(role).map(accessibleName);
    throw new Error(`No ${role} named ${JSON.stringify(name)}. Found: ${JSON.stringify(names)}`);
  }
  return match;
}

/** The first element matching `selector` whose own text nodes read `text`. */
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

/** What `renderInto` returns. */
export interface Rendered {
  /** The element the component is mounted into. A modal menu makes it inert and `aria-hidden`. */
  container: HTMLElement;
  wrapper: VueWrapper;
  /** Unmounts the component. */
  unmount: () => void;
}

const mounted: Rendered[] = [];

/** Mounts `component` into a fresh `<div>` of the body, the way a page holds an app. */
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

/** Lets Vue render what a change caused, including the ids core learns from refs. */
export async function settle(): Promise<void> {
  await nextTick();
  await nextTick();
}
