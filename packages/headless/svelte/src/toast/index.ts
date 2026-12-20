import ToastAction from "./action.svelte";
import ToastClose from "./close.svelte";
import ToastDescription from "./description.svelte";
import ToastRoot from "./root.svelte";
import ToastTitle from "./title.svelte";
import Toaster from "./toaster.svelte";

export { ToastAction, ToastClose, ToastDescription, ToastRoot, ToastTitle, Toaster };

export { useToaster } from "./context.js";
export { useToast } from "./use-toast.svelte.js";
export type {
  ToastActionProps,
  ToastCloseProps,
  ToastDescriptionProps,
  ToasterProps,
  ToastRenderer,
  ToastRootProps,
  ToastTitleProps,
} from "./types.js";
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
 * The flat names (`ToastTitle`) are the same components.
 */
export const Toast = {
  Root: ToastRoot,
  Title: ToastTitle,
  Description: ToastDescription,
  Action: ToastAction,
  Close: ToastClose,
};
