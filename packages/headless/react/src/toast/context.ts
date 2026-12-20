"use client";

import { createContext, useContext } from "react";
import type { Toaster } from "@kimak/core";

/** The toaster of the region around a part. `null` outside a `Toaster` region. */
export const ToastRegionContext = createContext<Toaster | null>(null);
ToastRegionContext.displayName = "ToastRegionContext";

/**
 * The id of the toast around a part. `null` outside a toast. Only the id travels, so the value
 * keeps its identity for as long as the toast is rendered, and a part subscribes to the toast it
 * needs on its own.
 */
export const ToastItemContext = createContext<string | null>(null);
ToastItemContext.displayName = "ToastItemContext";

/**
 * Returns the toaster of the region around the caller.
 *
 * @example
 * ```tsx
 * function Undo() {
 *   const toaster = useToaster();
 *   return <button onClick={() => toaster.dismiss()}>Clear all</button>;
 * }
 * ```
 */
export function useToaster(): Toaster {
  const toaster = useContext(ToastRegionContext);
  if (toaster === null) {
    throw new Error("[kimak] Toast parts must be rendered inside a Toaster");
  }
  return toaster;
}

/** Returns the id of the toast around the caller, naming the caller in the error. */
export function useToastId(caller: string): string {
  const id = useContext(ToastItemContext);
  if (id === null) {
    throw new Error(
      `[kimak] ${caller} must be rendered inside a toast (a Toaster render function)`,
    );
  }
  return id;
}
