"use client";

import {
  DialogClose,
  DialogContent as DialogContentPart,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps as DialogContentPartProps,
  type DialogOverlayProps,
  type DialogRootProps,
} from "@kimak/headless-react/dialog";

/** Props of {@link Dialog}: the dialog machine props (`open`, `modal`, …) and the parts. */
export type DialogProps = DialogRootProps;

/**
 * The dialog root: runs the machine and provides it to `DialogTrigger`, `DialogContent`, and the
 * other parts. Renders no DOM.
 *
 * The parts are also available as static members (`Dialog.Trigger`, `Dialog.Content`, …) for
 * client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Dialog>
 *   <DialogTrigger>Edit profile</DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Edit profile</DialogTitle>
 *       <DialogDescription>Change how others see you.</DialogDescription>
 *     </DialogHeader>
 *     <DialogFooter>
 *       <DialogClose>Cancel</DialogClose>
 *     </DialogFooter>
 *   </DialogContent>
 * </Dialog>
 * ```
 */
export function Dialog(props: DialogProps) {
  return <DialogRoot {...props} />;
}

/** Props of {@link DialogContent}: the headless content props plus the bundled parts' options. */
export interface DialogContentProps extends DialogContentPartProps {
  /**
   * Renders a close button in the corner of the content. It is empty, so the recipe draws a
   * cross in it, and its accessible name is `closeLabel`.
   *
   * @default true
   */
  showCloseButton?: boolean;
  /**
   * The accessible name of the corner close button.
   *
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the backdrop `<div>`, which a non-modal dialog does not render. */
  overlayProps?: Omit<DialogOverlayProps, "forceMount">;
}

/**
 * The dialog panel with its plumbing: a portal, the overlay, the `role="dialog"` content, and a
 * close button in the corner after the children. The overlay renders only while the dialog is
 * modal, so `<Dialog modal={false}>` leaves the page visible and usable. Props other than the ones
 * listed go to the content.
 */
export function DialogContent({
  children,
  showCloseButton = true,
  closeLabel = "Close",
  container,
  overlayProps,
  forceMount,
  ...props
}: DialogContentProps) {
  return (
    <DialogPortal container={container}>
      <DialogOverlay forceMount={forceMount} {...overlayProps} />
      <DialogContentPart forceMount={forceMount} {...props}>
        {children}
        {showCloseButton ? <DialogClose aria-label={closeLabel} /> : null}
      </DialogContentPart>
    </DialogPortal>
  );
}

/** The headless root. Same as {@link Dialog} itself. */
Dialog.Root = DialogRoot;
/** The trigger button. Same as `DialogTrigger`. */
Dialog.Trigger = DialogTrigger;
/** The portalled overlay and panel. Same as {@link DialogContent}. */
Dialog.Content = DialogContent;
/** The layout part for the title and description. Same as `DialogHeader`. */
Dialog.Header = DialogHeader;
/** The layout part for the actions. Same as `DialogFooter`. */
Dialog.Footer = DialogFooter;
/** The content's heading. Same as `DialogTitle`. */
Dialog.Title = DialogTitle;
/** The content's description. Same as `DialogDescription`. */
Dialog.Description = DialogDescription;
/** A button that closes the dialog. Same as `DialogClose`. */
Dialog.Close = DialogClose;
