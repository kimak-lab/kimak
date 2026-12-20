import type { DialogProps, DialogVariant } from "@kimak/core";
import type { Snippet } from "svelte";
import type { ButtonPartProps, PartProps, PortalProps, PresencePartProps } from "../types.js";

/**
 * Props of `DialogRoot`: the dialog machine props and the variant. Supports `bind:open` next to
 * `onOpenChange`. `initialFocus` and `finalFocus` are functions that return the element to focus.
 */
export interface DialogRootProps extends DialogProps {
  /**
   * What a component built on the dialog changes: the anatomy its parts are emitted under, the
   * role of the content, the behavior defaults, and the element that takes focus first. The
   * parts read it from the root. It is not a machine prop.
   * @default dialogVariant
   */
  variant?: DialogVariant;
  /** The trigger and the content. */
  children?: Snippet;
}

/** Props of `DialogTrigger`, the button that opens the dialog. */
export type DialogTriggerProps = ButtonPartProps;

/** Props of `DialogPortal`: what to render and where. */
export type DialogPortalProps = PortalProps;

/** Props of `DialogOverlay`, the backdrop behind the content. */
export type DialogOverlayProps = PresencePartProps;

/** Props of `DialogContent`, the `role="dialog"` panel. */
export type DialogContentProps = PresencePartProps;

/** Props of `DialogHeader`, the layout part that groups the title and the description. */
export type DialogHeaderProps = PartProps;

/** Props of `DialogTitle`, which labels the content. */
export type DialogTitleProps = PartProps;

/** Props of `DialogDescription`, which describes the content. */
export type DialogDescriptionProps = PartProps;

/** Props of `DialogFooter`, the layout part that groups the actions. */
export type DialogFooterProps = PartProps;

/** Props of `DialogClose`, a button that closes the dialog. */
export type DialogCloseProps = ButtonPartProps;
