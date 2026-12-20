import type { AlertDialogProps } from "@kimak/core";
import type { Snippet } from "svelte";
import type {
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogHeaderProps,
  DialogOverlayProps,
  DialogPortalProps,
  DialogTitleProps,
  DialogTriggerProps,
} from "../dialog/types.js";
import type { ButtonPartProps } from "../types.js";

/**
 * Props of `AlertDialogRoot`: the alert dialog machine props. Supports `bind:open` next to
 * `onOpenChange`. There is no `modal`: an alert dialog is always modal. `initialFocus` and
 * `finalFocus` are functions that return the element to focus.
 */
export interface AlertDialogRootProps extends AlertDialogProps {
  /** The trigger and the content. */
  children?: Snippet;
}

/** Props of `AlertDialogTrigger`, the button that opens the alert dialog. */
export type AlertDialogTriggerProps = DialogTriggerProps;

/** Props of `AlertDialogPortal`: what to render and where. */
export type AlertDialogPortalProps = DialogPortalProps;

/** Props of `AlertDialogOverlay`, the backdrop behind the content. */
export type AlertDialogOverlayProps = DialogOverlayProps;

/** Props of `AlertDialogContent`, the `role="alertdialog"` panel. */
export type AlertDialogContentProps = DialogContentProps;

/** Props of `AlertDialogHeader`, the layout part that groups the title and the description. */
export type AlertDialogHeaderProps = DialogHeaderProps;

/** Props of `AlertDialogTitle`, which labels the content. */
export type AlertDialogTitleProps = DialogTitleProps;

/** Props of `AlertDialogDescription`, which describes the content. */
export type AlertDialogDescriptionProps = DialogDescriptionProps;

/** Props of `AlertDialogFooter`, the layout part that groups the action and the cancel button. */
export type AlertDialogFooterProps = DialogFooterProps;

/** Props of `AlertDialogAction`, the button that confirms the decision. */
export type AlertDialogActionProps = ButtonPartProps;

/** Props of `AlertDialogCancel`, the button that dismisses the alert dialog without acting. */
export type AlertDialogCancelProps = ButtonPartProps;
