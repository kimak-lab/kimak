import { screen } from "@testing-library/svelte";
import { tick } from "svelte";
import { toaster } from "../index.js";

/** Lets Svelte flush what a change caused: the portal mounts one update after the region. */
export async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

/** Runs a change and lets Svelte render what it caused. */
export async function act(change: () => unknown): Promise<void> {
  await change();
  await settle();
}

/** The region of a toaster. */
export const region = (name = "Notifications") => screen.getByRole("region", { name });

/** Every toast element on the page, in DOM order. */
export const roots = () => [
  ...document.querySelectorAll<HTMLElement>('[data-scope="toast"][data-slot="root"]'),
];

/**
 * Leaves the default toaster empty for the next test: it lives for the whole module, and a closed
 * toast stays in its store when no region is mounted to remove it.
 */
export function emptyDefaultToaster() {
  toaster.dismiss();
  for (const toast of toaster.getSnapshot().context.toasts) toaster.remove(toast.id);
}
