import { ToastAction, ToastClose, ToastDescription, ToastRoot, ToastTitle } from "./toast.js";

export {
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastTitle,
  type ToastActionProps,
  type ToastCloseProps,
  type ToastDescriptionProps,
  type ToastRootProps,
  type ToastTitleProps,
} from "./toast.js";
export { Toaster, type ToasterProps, type ToastRenderer } from "./toaster.js";
export { useToaster } from "./context.js";
export { useToast } from "./use-toast.js";
export { createToaster, createToastFunction } from "@kimak/core";
export type {
  Toaster as ToasterStore,
  ToastAction as ToastActionOptions,
  ToastData,
  ToastFunction,
  ToastInput,
  ToastOptions,
  ToasterOptions,
  ToastPlacement,
  ToastPromiseMessages,
  ToastShorthand,
  ToastType,
} from "@kimak/core";
export { toastAnatomy } from "@kimak/spec";

/**
 * The parts of one toast as a namespace: `Toast.Root`, `Toast.Title`, `Toast.Description`,
 * `Toast.Action`, `Toast.Close`. The region that renders them is `Toaster`, exported next to it.
 *
 * Assembled here, outside the `"use client"` modules, so the members are client references
 * that Server Components can render too. The flat names (`ToastTitle`) are the same components.
 */
export const Toast = {
  Root: ToastRoot,
  Title: ToastTitle,
  Description: ToastDescription,
  Action: ToastAction,
  Close: ToastClose,
};
