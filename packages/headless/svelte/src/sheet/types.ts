import type { SheetProps } from "@kimak/core";
import type { Snippet } from "svelte";
import type {
  DialogCloseProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogHeaderProps,
  DialogOverlayProps,
  DialogPortalProps,
  DialogTitleProps,
  DialogTriggerProps,
} from "../dialog/types.js";

/**
 * Props of `SheetRoot`: the sheet machine props. Supports `bind:open` next to `onOpenChange`.
 * `initialFocus` and `finalFocus` are functions that return the element to focus.
 */
export interface SheetRootProps extends SheetProps {
  /** The trigger and the content. */
  children?: Snippet;
}

/** Props of `SheetTrigger`, the button that opens the sheet. */
export type SheetTriggerProps = DialogTriggerProps;

/** Props of `SheetPortal`: what to render and where. */
export type SheetPortalProps = DialogPortalProps;

/** Props of `SheetOverlay`, the backdrop behind the content. */
export type SheetOverlayProps = DialogOverlayProps;

/** Props of `SheetContent`, the `role="dialog"` panel. */
export type SheetContentProps = DialogContentProps;

/** Props of `SheetHeader`, the layout part that groups the title and the description. */
export type SheetHeaderProps = DialogHeaderProps;

/** Props of `SheetTitle`, which labels the content. */
export type SheetTitleProps = DialogTitleProps;

/** Props of `SheetDescription`, which describes the content. */
export type SheetDescriptionProps = DialogDescriptionProps;

/** Props of `SheetFooter`, the layout part that groups the actions. */
export type SheetFooterProps = DialogFooterProps;

/** Props of `SheetClose`, a button that closes the sheet. */
export type SheetCloseProps = DialogCloseProps;
