import DialogClose from "./close.svelte";
import DialogContent from "./content.svelte";
import DialogDescription from "./description.svelte";
import DialogFooter from "./footer.svelte";
import DialogHeader from "./header.svelte";
import DialogOverlay from "./overlay.svelte";
import DialogPortal from "./portal.svelte";
import DialogRoot from "./root.svelte";
import DialogTitle from "./title.svelte";
import DialogTrigger from "./trigger.svelte";

export {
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
};

/**
 * The dialog parts as one namespace: `Dialog.Root`, `Dialog.Trigger`, `Dialog.Portal`,
 * `Dialog.Overlay`, `Dialog.Content`, `Dialog.Header`, `Dialog.Title`, `Dialog.Description`,
 * `Dialog.Footer`, `Dialog.Close`.
 */
export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Portal: DialogPortal,
  Overlay: DialogOverlay,
  Content: DialogContent,
  Header: DialogHeader,
  Title: DialogTitle,
  Description: DialogDescription,
  Footer: DialogFooter,
  Close: DialogClose,
};

export { useDialog, useDialogService, useDialogVariant } from "./context.js";
export type {
  DialogCloseProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogHeaderProps,
  DialogOverlayProps,
  DialogPortalProps,
  DialogRootProps,
  DialogTitleProps,
  DialogTriggerProps,
} from "./types.js";
export { dialogAnatomy } from "@kimak/spec";
