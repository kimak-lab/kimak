import { tick } from "svelte";

/** The options of the example select, as the `items` prop describes them. */
export const fruitItems = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cranberry", label: "Cranberry" },
  { value: "plum", label: "Plum" },
] as const;

/** The trigger of the example select. */
export const trigger = () =>
  document.querySelector<HTMLElement>('[data-scope="select"][data-slot="trigger"]')!;

/** The hidden input of the example select. */
export const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="select"][data-slot="hiddenInput"]')!;

/**
 * Lets Svelte flush what a change caused. The ids core learns from refs arrive one update after
 * the part mounts, and `trackSelect` and `trackSelectInput` start a tick after their parts do.
 */
export async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}
