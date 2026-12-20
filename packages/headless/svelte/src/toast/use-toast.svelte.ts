import { selectToast, type Toaster as ToasterStore, type ToastData } from "@kimak/core";
import { useToastId, useToastRegion } from "./context.js";

/** What a part of a toast reads when it is created. */
export interface ToastPartContext {
  /** The toaster of the region. */
  toaster: ToasterStore;
  /** The id of the toast the part belongs to. */
  id: string;
  /**
   * Returns the toast, `undefined` once it is gone. The store replaces a toast object when that
   * toast changes and keeps it otherwise, so a part that reads it re-derives for its own toast
   * only.
   */
  getToast: () => ToastData | undefined;
}

/**
 * Reads the region and the toast around a part, naming the part in the error when it is outside
 * a toast. Call it during initialisation of a part.
 */
export function useToastPart(caller: string): ToastPartContext {
  const { getToaster, getSnapshot } = useToastRegion();
  const id = useToastId(caller);
  const toast = $derived(selectToast(getSnapshot(), id));
  return { toaster: getToaster(), id, getToast: () => toast };
}

/**
 * Returns a getter of the toast around the caller. Reading it in a `$derived` or in markup makes
 * that re-run when the toast changes, and only then. Call `useToast()` during initialisation of a
 * component rendered by the `children` snippet of `Toaster`, or by one of its parts. It throws
 * outside a toast, and the getter throws once the toast has been removed.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   import { useToast } from "@kimak/headless-svelte/toast";
 *
 *   const getToast = useToast();
 * </script>
 *
 * <progress value={Number(getToast().meta?.progress ?? 0)} max={100}></progress>
 * ```
 */
export function useToast(): () => ToastData {
  const { id, getToast } = useToastPart("useToast");
  return () => {
    const toast = getToast();
    if (!toast) throw new Error(`[kimak] useToast: the toast "${id}" has been removed`);
    return toast;
  };
}
