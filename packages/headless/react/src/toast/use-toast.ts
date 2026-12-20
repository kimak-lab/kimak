"use client";

import { useCallback } from "react";
import {
  selectToast,
  type Snapshot,
  type Toaster,
  type ToasterContext,
  type ToasterProps,
  type ToastData,
} from "@kimak/core";
import { useSelector } from "../use-selector.js";
import { useToaster, useToastId } from "./context.js";

/**
 * Subscribes the caller to one toast of a toaster and returns it, `undefined` once it is gone.
 * The store replaces a toast object when that toast changes and keeps it otherwise, so identity
 * is the right comparison and the caller renders for its own toast only.
 */
export function useToastById(toaster: Toaster, id: string): ToastData | undefined {
  const select = useCallback(
    (snapshot: Snapshot<ToasterContext, ToasterProps>) => selectToast(snapshot, id),
    [id],
  );
  return useSelector(toaster, select, Object.is);
}

/**
 * Returns the toast around the caller and re-renders it when that toast changes, and only then.
 * Use it in a component rendered by the render function of `Toaster`, or by one of its parts.
 * Throws outside a toast.
 *
 * @example
 * ```tsx
 * function Progress() {
 *   const toast = useToast();
 *   return <progress value={Number(toast.meta?.progress ?? 0)} max={100} />;
 * }
 * ```
 */
export function useToast(): ToastData {
  const toaster = useToaster();
  const id = useToastId("useToast");
  const toast = useToastById(toaster, id);
  if (!toast) throw new Error(`[kimak] useToast: the toast "${id}" has been removed`);
  return toast;
}
