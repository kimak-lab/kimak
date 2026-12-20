import { createToaster, type ToasterOptions } from "@kimak/core";
import { render, screen } from "@testing-library/svelte";
import { flushSync, tick } from "svelte";
import type { ToasterProps } from "../types.js";
import Example from "./example.svelte";

/** A toaster whose toasts stay, so a test controls their end itself. */
export const staying = (options: ToasterOptions = {}) =>
  createToaster({ duration: Infinity, ...options });

/**
 * Lets Svelte flush what a change caused: the portal mounts one update after the region, ids that
 * core learns from refs arrive one update after their part, and a closing toast waits a
 * microtask for its animations. Microtasks only, so it works under fake timers.
 */
export async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

/** Runs a change and lets Svelte render what it caused. The counterpart of React's `act`. */
export async function act(change: () => unknown): Promise<void> {
  await change();
  await settle();
}

/** Focuses an element the way a keyboard user arrives on it, and lets Svelte catch up. */
export async function focus(element: HTMLElement): Promise<void> {
  // `flushSync`, or the next Tab reads stale `tabindex` attributes.
  flushSync(() => element.focus());
  await settle();
}

/** What a test keeps of a rendered example. */
export interface ExampleView {
  /** Unmounts the example. */
  unmount: () => void;
  /** Gives the example new props; the ones left out keep their value. */
  rerender: (props: Partial<ToasterProps>) => Promise<void>;
}

/** Mounts {@link Example} (a button outside the region, and the region) and lets it settle. */
export async function renderExample(props: ToasterProps): Promise<ExampleView> {
  const view = render(Example, { props });
  await settle();
  return view;
}

/** The button outside the region. */
export const outside = () => screen.getByRole("button", { name: "Outside" });

/** The region. */
export const region = (name = "Notifications") => screen.getByRole("region", { name });

/** The toast elements of the region, in DOM order. */
export const toastElements = () => [
  ...region().querySelectorAll<HTMLElement>('[data-scope="toast"][data-slot="root"]'),
];

/** The text of the title of every toast, in DOM order. */
export const toastTitles = () =>
  toastElements().map(
    (element) => element.querySelector('[data-slot="title"]')?.textContent?.trim() ?? null,
  );

/** One toast element by the text of its title. */
export const toastByTitle = (title: string) => {
  const found = toastElements().find(
    (element) => element.querySelector('[data-slot="title"]')?.textContent?.trim() === title,
  );
  if (!found) throw new Error(`no toast titled "${title}"`);
  return found;
};
