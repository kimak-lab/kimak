"use client";

import type { ReactNode } from "react";
import {
  machinePropKeys,
  sheetVariant,
  splitProps,
  type SheetApi,
  type SheetProps as CoreSheetProps,
} from "@kimak/core";
import { sheetSpec } from "@kimak/spec";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  useDialog,
  type DialogCloseProps,
  type DialogContentProps,
  type DialogDescriptionProps,
  type DialogFooterProps,
  type DialogHeaderProps,
  type DialogOverlayProps,
  type DialogPortalProps,
  type DialogTitleProps,
  type DialogTriggerProps,
} from "../dialog/dialog.js";
import type { ReactPropTypes } from "../normalize-props.js";

// The sheet is the dialog machine and the dialog parts under the `sheet` scope. Each part
// forwards to its dialog part, which reads the variant from the root. The edge the sheet is
// attached to (`data-side`) is look, so the sugar writes it and nothing here knows about it.

const SHEET_MACHINE_KEYS = machinePropKeys(sheetSpec);

/**
 * Returns the api of the nearest {@link SheetRoot} (`open`, `setOpen`, and the part prop
 * getters) and re-renders the caller when it changes.
 *
 * @example
 * ```tsx
 * function Apply() {
 *   const sheet = useSheet();
 *   return <button onClick={() => sheet.setOpen(false)}>Apply</button>;
 * }
 * ```
 */
export function useSheet(): SheetApi<ReactPropTypes> {
  return useDialog();
}

/** Props of {@link SheetRoot}: the sheet machine props and the parts. */
export interface SheetRootProps extends CoreSheetProps {
  /** The sheet parts. */
  children?: ReactNode;
}

/**
 * Runs the sheet machine and provides it to the parts. Renders no DOM and does not re-render
 * when the sheet opens or closes; the parts do.
 */
export function SheetRoot({ children, ...props }: SheetRootProps) {
  const [machineProps] = splitProps(props, SHEET_MACHINE_KEYS);
  return (
    <DialogRoot {...machineProps} variant={sheetVariant}>
      {children}
    </DialogRoot>
  );
}

/** Props of {@link SheetTrigger}: the native `<button>` attributes and `render`. */
export type SheetTriggerProps = DialogTriggerProps;

/** Renders the `<button>` that opens the sheet. */
export function SheetTrigger(props: SheetTriggerProps) {
  return <DialogTrigger {...props} />;
}

/** Props of {@link SheetPortal}: what to render and where. */
export type SheetPortalProps = DialogPortalProps;

/**
 * Renders its children into `container` (`document.body` by default), so the overlay and the
 * content escape clipping and stacking ancestors.
 */
export function SheetPortal(props: SheetPortalProps) {
  return <DialogPortal {...props} />;
}

/** Props of {@link SheetOverlay}: the native `<div>` attributes, `render`, and `forceMount`. */
export type SheetOverlayProps = DialogOverlayProps;

/**
 * Renders the backdrop `<div>` behind the content. It stays mounted while closing until its exit
 * animation finishes.
 */
export function SheetOverlay(props: SheetOverlayProps) {
  return <DialogOverlay {...props} />;
}

/** Props of {@link SheetContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type SheetContentProps = DialogContentProps;

/**
 * Renders the `role="dialog"` panel, labelled by {@link SheetTitle} and described by
 * {@link SheetDescription}. While open it runs the sheet effects (dismissal, focus, and for a
 * modal sheet the scroll lock and the inert page); it stays mounted while closing until its
 * exit animation finishes.
 */
export function SheetContent(props: SheetContentProps) {
  return <DialogContent {...props} />;
}

/** Props of {@link SheetHeader}: the native `<div>` attributes and `render`. */
export type SheetHeaderProps = DialogHeaderProps;

/** Renders the `<div>` that groups the title and the description. It only lays them out. */
export function SheetHeader(props: SheetHeaderProps) {
  return <DialogHeader {...props} />;
}

/** Props of {@link SheetTitle}: the native `<h2>` attributes and `render`. */
export type SheetTitleProps = DialogTitleProps;

/** Renders the `<h2>` that names the content (`aria-labelledby`). */
export function SheetTitle(props: SheetTitleProps) {
  return <DialogTitle {...props} />;
}

/** Props of {@link SheetDescription}: the native `<p>` attributes and `render`. */
export type SheetDescriptionProps = DialogDescriptionProps;

/** Renders the `<p>` that describes the content (`aria-describedby`). */
export function SheetDescription(props: SheetDescriptionProps) {
  return <DialogDescription {...props} />;
}

/** Props of {@link SheetFooter}: the native `<div>` attributes and `render`. */
export type SheetFooterProps = DialogFooterProps;

/** Renders the `<div>` that groups the actions of the sheet. It only lays them out. */
export function SheetFooter(props: SheetFooterProps) {
  return <DialogFooter {...props} />;
}

/** Props of {@link SheetClose}: the native `<button>` attributes and `render`. */
export type SheetCloseProps = DialogCloseProps;

/** Renders a `<button>` inside the content that closes the sheet and returns focus. */
export function SheetClose(props: SheetCloseProps) {
  return <DialogClose {...props} />;
}
