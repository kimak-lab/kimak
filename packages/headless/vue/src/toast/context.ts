import type { Toaster } from "@kimak/core";
import { inject, provide, type InjectionKey, type ShallowRef } from "vue";
import { useToasterSnapshot, type ToasterSnapshot } from "./use-toaster-snapshot.js";

/** What a `Toaster` region provides to the toasts inside it. */
export interface ToastRegion {
  /** The toaster the region shows. It does not change for as long as the region is mounted. */
  toaster: Toaster;
  /**
   * The snapshot of the toaster, one subscription for the whole region. A part reads its own
   * toast out of it with a computed, so it re-renders when that toast changes and not for the
   * others.
   */
  snapshot: Readonly<ShallowRef<ToasterSnapshot>>;
}

const ToastRegionKey: InjectionKey<ToastRegion> = Symbol("kimak-toast-region");
const ToastItemKey: InjectionKey<string> = Symbol("kimak-toast-item");

/**
 * Subscribes to `toaster` and provides it, with its snapshot, to the components below. Call it in
 * the `setup()` of the region, once per mounted region.
 *
 * It is a part of the region, not of the public API: the `Toaster` component calls it, and tests
 * call it to put a part inside a region without a toast.
 *
 * @returns What the parts below read.
 */
export function provideToastRegion(toaster: Toaster): ToastRegion {
  const region: ToastRegion = { toaster, snapshot: useToasterSnapshot(toaster) };
  provide(ToastRegionKey, region);
  return region;
}

/**
 * Provides the id of the toast the components below belong to. Call it in the `setup()` of the
 * component that renders one toast. Only the id travels: it is a string that does not change for
 * as long as the toast is rendered.
 */
export function provideToastId(id: string): void {
  provide(ToastItemKey, id);
}

/** Returns the region around the caller, or throws outside a `Toaster`. */
export function useToastRegion(): ToastRegion {
  const region = inject(ToastRegionKey, null);
  if (region === null) {
    throw new Error("[kimak] Toast parts must be rendered inside a Toaster");
  }
  return region;
}

/** Returns the id of the toast around the caller, naming the caller in the error. */
export function useToastId(caller: string): string {
  const id = inject(ToastItemKey, null);
  if (id === null) {
    throw new Error(`[kimak] ${caller} must be rendered inside a toast (a Toaster scoped slot)`);
  }
  return id;
}

/**
 * Returns the toaster of the region around the caller. Call it in `setup()` of a component that
 * renders inside a `Toaster`. Throws outside one.
 *
 * @example
 * ```ts
 * const ClearAll = defineComponent({
 *   setup() {
 *     const toaster = useToaster();
 *     return () => h("button", { type: "button", onClick: () => toaster.dismiss() }, "Clear all");
 *   },
 * });
 * ```
 */
export function useToaster(): Toaster {
  return useToastRegion().toaster;
}
