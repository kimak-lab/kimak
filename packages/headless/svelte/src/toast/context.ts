import type { Toaster as ToasterStore } from "@kimak/core";
import { createContext } from "../context.js";
import type { ToasterSnapshot } from "./use-toaster-snapshot.svelte.js";

/** What a `Toaster` region provides to the toasts inside it. */
export interface ToastRegionContextValue {
  /**
   * Returns the toaster the region shows. A getter, because the `toaster` prop can change; the
   * toasts below are rebuilt then, so a part reads it once, when it is created.
   */
  getToaster: () => ToasterStore;
  /**
   * Returns the snapshot of the toaster: one subscription for the whole region. A part derives
   * its own toast from it, so it follows that toast and not the others.
   */
  getSnapshot: () => ToasterSnapshot;
}

/** What the item of one toast provides to its parts. */
export interface ToastItemContextValue {
  /** The id of the toast. A getter on the item's own prop; the list keys the item by it. */
  readonly id: string;
}

// Both contexts read `null` outside their provider, because the parts name themselves in the
// message and React's messages are the contract: a part outside a region and a part outside a
// toast fail differently.
const [readRegion, provideToastRegion] = createContext<ToastRegionContextValue | null>(
  "ToastRegion",
  { fallback: null },
);
const [readItem, provideToastItem] = createContext<ToastItemContextValue | null>("ToastItem", {
  fallback: null,
});

export { provideToastItem, provideToastRegion };

/** Returns the region around the caller, or throws outside a `Toaster`. */
export function useToastRegion(): ToastRegionContextValue {
  const region = readRegion();
  if (region === null) {
    throw new Error("[kimak] Toast parts must be rendered inside a Toaster");
  }
  return region;
}

/** Returns the id of the toast around the caller, naming the caller in the error. */
export function useToastId(caller: string): string {
  const item = readItem();
  if (item === null) {
    throw new Error(`[kimak] ${caller} must be rendered inside a toast (a Toaster snippet)`);
  }
  return item.id;
}

/**
 * Returns the toaster of the region around the caller. Call it during initialisation of a
 * component that renders inside a `Toaster`. Throws outside one.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   import { useToaster } from "@kimak/headless-svelte/toast";
 *
 *   const toaster = useToaster();
 * </script>
 *
 * <button type="button" onclick={() => toaster.dismiss()}>Clear all</button>
 * ```
 */
export function useToaster(): ToasterStore {
  return useToastRegion().getToaster();
}
