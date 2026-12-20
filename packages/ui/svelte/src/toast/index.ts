import Toaster from "./toaster.svelte";

export { Toaster };
export { toast, toaster } from "./toast.js";
export type { ToasterProps } from "./toaster.svelte";
export {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastTitle,
  createToaster,
  createToastFunction,
  useToast,
  useToaster,
  type ToastActionOptions,
  type ToastActionProps,
  type ToastCloseProps,
  type ToastData,
  type ToastDescriptionProps,
  type ToastFunction,
  type ToastInput,
  type ToasterOptions,
  type ToasterStore,
  type ToastOptions,
  type ToastPlacement,
  type ToastPromiseMessages,
  type ToastRenderer,
  type ToastRootProps,
  type ToastShorthand,
  type ToastTitleProps,
  type ToastType,
} from "@kimak/headless-svelte/toast";
