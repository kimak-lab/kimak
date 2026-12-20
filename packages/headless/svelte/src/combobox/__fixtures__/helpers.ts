import { tick } from "svelte";

/** The options of the example combobox, as the `items` prop describes them. */
export const fruitItems = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cranberry", label: "Cranberry" },
  { value: "plum", label: "Plum" },
] as const;

/** The visible input of the example combobox. */
export const input = () =>
  document.querySelector<HTMLInputElement>('[data-scope="combobox"][data-slot="input"]')!;

/** The main hidden input of the example combobox. */
export const hiddenInput = () =>
  document.querySelector<HTMLInputElement>('[data-scope="combobox"][data-slot="hiddenInput"]')!;

/** Every hidden input of the example combobox, the main one first. */
export const hiddenInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>(
    '[data-scope="combobox"][data-slot="hiddenInput"]',
  ),
];

/**
 * Lets Svelte flush what a change caused. The ids core learns from refs arrive one update after
 * the part mounts, and `trackCombobox` and `trackComboboxInput` start a tick after their parts
 * do. `autoHighlight` applies a microtask after the list has re-rendered.
 */
export async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}
