"use client";

import {
  createContext,
  useContext,
  useId,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  connectDialog,
  createDialogMachine,
  dialogVariant,
  trackDialog,
  type DialogApi,
  type DialogProps as CoreDialogProps,
  type DialogService,
  type DialogVariant,
} from "@kimak/core";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Portal, type PortalProps } from "../portal.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";
import { useTrackWhile } from "../use-track-while.js";

const [DialogServiceContext, useService] = createServiceContext<DialogService>("Dialog");

// Next to the service, not inside it: the variant is a prop of the Root, not machine state. The
// default is the plain dialog, so a part outside any variant behaves as before.
const DialogVariantContext = createContext<DialogVariant>(dialogVariant);
DialogVariantContext.displayName = "DialogVariantContext";

/**
 * Returns the service of the nearest {@link DialogRoot}, for a component built on the dialog
 * machine (Alert Dialog, Sheet) that connects it under its own variant. Most code wants
 * {@link useDialog}.
 *
 * @example
 * ```tsx
 * const service = useDialogService();
 * const api = connectDialog(service, normalizeProps, alertDialogVariant);
 * ```
 */
export function useDialogService(): DialogService {
  return useService();
}

/**
 * Returns the {@link DialogVariant} of the nearest {@link DialogRoot}: the plain dialog unless
 * the root was given a `variant`. A component built on the dialog parts (Alert Dialog, Sheet)
 * reads it to connect the machine under its own anatomy and role.
 *
 * @example
 * ```tsx
 * const variant = useDialogVariant();
 * const api = connectDialog(service, normalizeProps, variant);
 * ```
 */
export function useDialogVariant(): DialogVariant {
  return useContext(DialogVariantContext);
}

function useDialogApi(service: DialogService): DialogApi<ReactPropTypes> {
  const variant = useDialogVariant();
  useSnapshot(service);
  return connectDialog(service, normalizeProps, variant);
}

/**
 * Returns the api of the nearest {@link DialogRoot} (`open`, `setOpen`, and the part prop
 * getters) and re-renders the caller when it changes.
 *
 * @example
 * ```tsx
 * function Confirm() {
 *   const dialog = useDialog();
 *   return <button onClick={() => dialog.setOpen(false)}>Confirm</button>;
 * }
 * ```
 */
export function useDialog(): DialogApi<ReactPropTypes> {
  return useDialogApi(useDialogService());
}

/** Props of {@link DialogRoot}: the dialog machine props, the variant, and the parts. */
export interface DialogRootProps extends CoreDialogProps {
  /**
   * What a component built on the dialog changes: the anatomy its parts are emitted under, the
   * role of the content, the behavior defaults, and the element that takes focus first. The
   * parts read it from the root. It is not a machine prop and is read on every render, so keep
   * the object stable.
   *
   * @default dialogVariant
   */
  variant?: DialogVariant;
  /** The dialog parts. */
  children?: ReactNode;
}

/**
 * Runs the dialog machine and provides it, with its variant, to the parts. Renders no DOM and
 * does not re-render when the dialog opens or closes; the parts do.
 */
export function DialogRoot({
  children,
  id,
  dir,
  variant = dialogVariant,
  ...props
}: DialogRootProps) {
  const reactId = useId();
  const resolvedDir = useDirection(dir);
  const service = useMachine(createDialogMachine, {
    ...props,
    dir: resolvedDir,
    id: id ?? reactId,
  });

  return (
    <DialogServiceContext value={service}>
      <DialogVariantContext value={variant}>{children}</DialogVariantContext>
    </DialogServiceContext>
  );
}

/** Props of {@link DialogTrigger}: the native `<button>` attributes and `render`. */
export type DialogTriggerProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/** Renders the `<button>` that opens the dialog. */
export function DialogTrigger({ render, ...props }: DialogTriggerProps) {
  const api = useDialogApi(useDialogService());
  const triggerProps = useMergedProps(api.getTriggerProps(), props);
  return <Primitive.button render={render} {...triggerProps} />;
}

/** Props of {@link DialogPortal}: what to render and where. */
export type DialogPortalProps = PortalProps;

/**
 * Renders its children into `container` (`document.body` by default), so the overlay and the
 * content escape clipping and stacking ancestors. Renders nothing on the server and in the first
 * client render.
 */
export function DialogPortal(props: DialogPortalProps) {
  return <Portal {...props} />;
}

/** Props of {@link DialogOverlay}: the native `<div>` attributes, `render`, and `forceMount`. */
export type DialogOverlayProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the overlay mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the backdrop `<div>` behind the content. It stays mounted while closing until its exit
 * animation finishes. It renders nothing while the dialog is not modal, even with `forceMount`:
 * a non-modal dialog leaves the page usable, and a backdrop would dim and block it.
 */
export function DialogOverlay({ render, forceMount, ...props }: DialogOverlayProps) {
  const api = useDialogApi(useDialogService());
  const presence = usePresence(api.open, { forceMount });
  const overlayProps = useMergedProps(api.getOverlayProps(), props, { ref: presence.ref });

  if (!api.modal || !presence.mounted) return null;
  return <Primitive.div render={render} {...overlayProps} />;
}

/** Props of {@link DialogContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type DialogContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the panel (`role="dialog"`, or the role of the root's variant), labelled by {@link DialogTitle} and described by
 * {@link DialogDescription}. While open it runs the dialog effects (dismissal, focus, and for a
 * modal dialog the scroll lock and the inert page); it stays mounted while closing until its
 * exit animation finishes.
 */
export function DialogContent({ render, forceMount, ...props }: DialogContentProps) {
  const service = useDialogService();
  const variant = useDialogVariant();
  const api = useDialogApi(service);
  const presence = usePresence(api.open, { forceMount });
  const contentProps = useMergedProps(api.getContentProps(), props, { ref: presence.ref });
  // One function per variant: a new identity would stop and restart the effect on every render.
  const track = useMemo(
    () =>
      variant === dialogVariant
        ? trackDialog
        : (target: DialogService) => trackDialog(target, variant),
    [variant],
  );

  // Effects run while open only. During the exit animation the dialog is already closed, so the
  // page is usable again and focus has returned.
  useTrackWhile(api.open, service, track);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}

/** Props of {@link DialogHeader}: the native `<div>` attributes and `render`. */
export type DialogHeaderProps = WithRender<ComponentProps<"div">>;

/** Renders the `<div>` that groups the title and the description. It only lays them out. */
export function DialogHeader({ render, ...props }: DialogHeaderProps) {
  const api = useDialogApi(useDialogService());
  const headerProps = useMergedProps(api.getHeaderProps(), props);
  return <Primitive.div render={render} {...headerProps} />;
}

/** Props of {@link DialogTitle}: the native `<h2>` attributes and `render`. */
export type DialogTitleProps = WithRender<ComponentProps<"h2">>;

/** Renders the `<h2>` that names the content (`aria-labelledby`). */
export function DialogTitle({ render, ...props }: DialogTitleProps) {
  const api = useDialogApi(useDialogService());
  const titleProps = useMergedProps(api.getTitleProps(), props);
  return <Primitive.h2 render={render} {...titleProps} />;
}

/** Props of {@link DialogDescription}: the native `<p>` attributes and `render`. */
export type DialogDescriptionProps = WithRender<ComponentProps<"p">>;

/** Renders the `<p>` that describes the content (`aria-describedby`). */
export function DialogDescription({ render, ...props }: DialogDescriptionProps) {
  const api = useDialogApi(useDialogService());
  const descriptionProps = useMergedProps(api.getDescriptionProps(), props);
  return <Primitive.p render={render} {...descriptionProps} />;
}

/** Props of {@link DialogFooter}: the native `<div>` attributes and `render`. */
export type DialogFooterProps = WithRender<ComponentProps<"div">>;

/** Renders the `<div>` that groups the actions of the dialog. It only lays them out. */
export function DialogFooter({ render, ...props }: DialogFooterProps) {
  const api = useDialogApi(useDialogService());
  const footerProps = useMergedProps(api.getFooterProps(), props);
  return <Primitive.div render={render} {...footerProps} />;
}

/** Props of {@link DialogClose}: the native `<button>` attributes and `render`. */
export type DialogCloseProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/** Renders a `<button>` inside the content that closes the dialog and returns focus. */
export function DialogClose({ render, ...props }: DialogCloseProps) {
  const api = useDialogApi(useDialogService());
  const closeProps = useMergedProps(api.getCloseProps(), props);
  return <Primitive.button render={render} {...closeProps} />;
}
