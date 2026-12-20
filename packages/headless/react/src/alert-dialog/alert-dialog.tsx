"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  alertDialogVariant,
  connectAlertDialog,
  machinePropKeys,
  splitProps,
  type AlertDialogApi,
  type AlertDialogProps as CoreAlertDialogProps,
  type AlertDialogService,
} from "@kimak/core";
import { alertDialogSpec } from "@kimak/spec";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  useDialogService,
  type DialogContentProps,
  type DialogDescriptionProps,
  type DialogFooterProps,
  type DialogHeaderProps,
  type DialogOverlayProps,
  type DialogPortalProps,
  type DialogTitleProps,
  type DialogTriggerProps,
} from "../dialog/dialog.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMergedProps } from "../use-merged-props.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";

// The alert dialog is the dialog machine and the dialog parts under another variant. Only the
// root, the action, and the cancel button are written here; every other part forwards to its
// dialog part, which reads the variant from the root.

const ALERT_DIALOG_MACHINE_KEYS = machinePropKeys(alertDialogSpec);

function useAlertDialogApi(service: AlertDialogService): AlertDialogApi<ReactPropTypes> {
  useSnapshot(service);
  return connectAlertDialog(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link AlertDialogRoot} (`open`, `setOpen`, and the part prop
 * getters, including `getCancelProps` and `getActionProps`) and re-renders the caller when it
 * changes.
 *
 * @example
 * ```tsx
 * function Status() {
 *   const alertDialog = useAlertDialog();
 *   return <output>{alertDialog.open ? "Waiting for an answer" : "Idle"}</output>;
 * }
 * ```
 */
export function useAlertDialog(): AlertDialogApi<ReactPropTypes> {
  return useAlertDialogApi(useDialogService());
}

/** Props of {@link AlertDialogRoot}: the alert dialog machine props and the parts. */
export interface AlertDialogRootProps extends CoreAlertDialogProps {
  /** The alert dialog parts. */
  children?: ReactNode;
}

/**
 * Runs the alert dialog machine and provides it to the parts. Renders no DOM and does not
 * re-render when the alert dialog opens or closes; the parts do.
 *
 * It is a modal dialog with `role="alertdialog"` whose focus starts on the cancel button and
 * which a press outside does not close. Only the machine props of the spec reach the machine,
 * so a `modal` passed from untyped code is dropped: an alert dialog is always modal.
 */
export function AlertDialogRoot({ children, ...props }: AlertDialogRootProps) {
  const [machineProps] = splitProps(props, ALERT_DIALOG_MACHINE_KEYS);
  return (
    <DialogRoot {...machineProps} variant={alertDialogVariant}>
      {children}
    </DialogRoot>
  );
}

/** Props of {@link AlertDialogTrigger}: the native `<button>` attributes and `render`. */
export type AlertDialogTriggerProps = DialogTriggerProps;

/** Renders the `<button>` that opens the alert dialog. */
export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return <DialogTrigger {...props} />;
}

/** Props of {@link AlertDialogPortal}: what to render and where. */
export type AlertDialogPortalProps = DialogPortalProps;

/**
 * Renders its children into `container` (`document.body` by default), so the overlay and the
 * content escape clipping and stacking ancestors.
 */
export function AlertDialogPortal(props: AlertDialogPortalProps) {
  return <DialogPortal {...props} />;
}

/** Props of {@link AlertDialogOverlay}: the native `<div>` attributes, `render`, and `forceMount`. */
export type AlertDialogOverlayProps = DialogOverlayProps;

/**
 * Renders the backdrop `<div>` behind the content. It stays mounted while closing until its exit
 * animation finishes.
 */
export function AlertDialogOverlay(props: AlertDialogOverlayProps) {
  return <DialogOverlay {...props} />;
}

/** Props of {@link AlertDialogContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type AlertDialogContentProps = DialogContentProps;

/**
 * Renders the `role="alertdialog"` panel, labelled by {@link AlertDialogTitle} and described by
 * {@link AlertDialogDescription}. While open it runs the alert dialog effects (focus on the
 * cancel button, Escape, the scroll lock, and the inert page); it stays mounted while closing
 * until its exit animation finishes.
 */
export function AlertDialogContent(props: AlertDialogContentProps) {
  return <DialogContent {...props} />;
}

/** Props of {@link AlertDialogHeader}: the native `<div>` attributes and `render`. */
export type AlertDialogHeaderProps = DialogHeaderProps;

/** Renders the `<div>` that groups the title and the description. It only lays them out. */
export function AlertDialogHeader(props: AlertDialogHeaderProps) {
  return <DialogHeader {...props} />;
}

/** Props of {@link AlertDialogTitle}: the native `<h2>` attributes and `render`. */
export type AlertDialogTitleProps = DialogTitleProps;

/** Renders the `<h2>` that names the content (`aria-labelledby`). An alert dialog needs one. */
export function AlertDialogTitle(props: AlertDialogTitleProps) {
  return <DialogTitle {...props} />;
}

/** Props of {@link AlertDialogDescription}: the native `<p>` attributes and `render`. */
export type AlertDialogDescriptionProps = DialogDescriptionProps;

/** Renders the `<p>` that describes the content (`aria-describedby`). */
export function AlertDialogDescription(props: AlertDialogDescriptionProps) {
  return <DialogDescription {...props} />;
}

/** Props of {@link AlertDialogFooter}: the native `<div>` attributes and `render`. */
export type AlertDialogFooterProps = DialogFooterProps;

/** Renders the `<div>` that groups the action and the cancel button. It only lays them out. */
export function AlertDialogFooter(props: AlertDialogFooterProps) {
  return <DialogFooter {...props} />;
}

/** Props of {@link AlertDialogAction}: the native `<button>` attributes and `render`. */
export type AlertDialogActionProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/**
 * Renders the `<button>` that confirms the decision. A click closes the alert dialog and runs
 * the `onClick` you pass, right after the close is requested. To keep the alert dialog open
 * while the action runs, control `open` and ignore the close request.
 */
export function AlertDialogAction({ render, ...props }: AlertDialogActionProps) {
  const api = useAlertDialog();
  const actionProps = useMergedProps(api.getActionProps(), props);
  return <Primitive.button render={render} {...actionProps} />;
}

/** Props of {@link AlertDialogCancel}: the native `<button>` attributes and `render`. */
export type AlertDialogCancelProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/**
 * Renders the `<button>` that dismisses the alert dialog without acting. It takes focus when the
 * alert dialog opens, and focus returns to the trigger when it closes.
 */
export function AlertDialogCancel({ render, ...props }: AlertDialogCancelProps) {
  const api = useAlertDialog();
  const cancelProps = useMergedProps(api.getCancelProps(), props);
  return <Primitive.button render={render} {...cancelProps} />;
}
