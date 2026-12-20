import {
  connectToaster,
  selectToast,
  type Toaster,
  type ToasterApi,
  type ToastData,
} from "@kimak/core";
import type { ComputedRef } from "vue";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { useToastId, useToastRegion } from "./context.js";
import { useToasterSelector } from "./use-toaster-snapshot.js";

/** What a part of a toast reads in `setup()`. */
export interface ToastPartContext {
  /** The toaster of the region. */
  toaster: Toaster;
  /** The id of the toast the part belongs to. */
  id: string;
  /**
   * The toast, `undefined` once it is gone. The store replaces a toast object when that toast
   * changes and keeps it otherwise, so a part that reads it re-renders for its own toast only.
   */
  toast: ComputedRef<ToastData | undefined>;
  /**
   * Connects the toaster for one render. The parts do not follow the store through it: the props
   * of a toast's parts depend on the toast, which each part reads from `toast` where it needs it.
   */
  getApi: () => ToasterApi<VuePropTypes>;
}

/**
 * Reads the region and the toast around a part, naming the part in the error when it is outside
 * a toast. Call it in the `setup()` of a part.
 */
export function useToastPart(caller: string): ToastPartContext {
  const { toaster, snapshot } = useToastRegion();
  const id = useToastId(caller);
  const toast = useToasterSelector(snapshot, (value) => selectToast(value, id), Object.is);
  return { toaster, id, toast, getApi: () => connectToaster(toaster, normalizeProps) };
}

/**
 * Returns a getter of the toast around the caller. Reading it in a render or a computed makes
 * that re-run when the toast changes, and only then. Call `useToast()` in `setup()` of a
 * component rendered by the scoped slot of `Toaster`, or by one of its parts. It throws outside a
 * toast, and the getter throws once the toast has been removed.
 *
 * @example
 * ```ts
 * const Progress = defineComponent({
 *   setup() {
 *     const toast = useToast();
 *     return () => h("progress", { value: Number(toast().meta?.progress ?? 0), max: 100 });
 *   },
 * });
 * ```
 */
export function useToast(): () => ToastData {
  const { id, toast } = useToastPart("useToast");
  return () => {
    const current = toast.value;
    if (!current) throw new Error(`[kimak] useToast: the toast "${id}" has been removed`);
    return current;
  };
}
