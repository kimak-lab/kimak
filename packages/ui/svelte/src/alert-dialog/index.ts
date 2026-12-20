import {
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@kimak/headless-svelte/alert-dialog";
import AlertDialogAction from "./action.svelte";
import AlertDialogComponent from "./alert-dialog.svelte";
import AlertDialogCancel from "./cancel.svelte";
import AlertDialogContent from "./content.svelte";

export {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
};

/**
 * The alert dialog root. Also carries the parts as static members (`AlertDialog.Root`,
 * `AlertDialog.Trigger`, `AlertDialog.Content`, `AlertDialog.Header`, `AlertDialog.Footer`,
 * `AlertDialog.Title`, `AlertDialog.Description`, `AlertDialog.Action`, `AlertDialog.Cancel`).
 * `AlertDialog.Content` is the sugar content (portal + overlay + content), like the flat
 * `AlertDialogContent`.
 */
export const AlertDialog = Object.assign(AlertDialogComponent, {
  Root: AlertDialogRoot,
  Trigger: AlertDialogTrigger,
  Content: AlertDialogContent,
  Header: AlertDialogHeader,
  Footer: AlertDialogFooter,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Action: AlertDialogAction,
  Cancel: AlertDialogCancel,
});

export { useAlertDialog } from "@kimak/headless-svelte/alert-dialog";
export type {
  AlertDialogDescriptionProps,
  AlertDialogFooterProps,
  AlertDialogHeaderProps,
  AlertDialogTitleProps,
  AlertDialogTriggerProps,
} from "@kimak/headless-svelte/alert-dialog";
export type { AlertDialogActionProps } from "./action.svelte";
export type { AlertDialogProps } from "./alert-dialog.svelte";
export type { AlertDialogCancelProps } from "./cancel.svelte";
export type { AlertDialogContentProps } from "./content.svelte";
export {
  alertDialogActionAttrs,
  alertDialogCancelAttrs,
  alertDialogContentAttrs,
  buttonSizes,
  buttonVariants,
  type ButtonSize,
  type ButtonVariant,
} from "./alert-dialog-attrs.js";
