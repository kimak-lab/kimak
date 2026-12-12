import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "@kimak/headless-svelte";
import DialogContent from "./content.svelte";
import DialogComponent from "./dialog.svelte";

export {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
};

/**
 * The dialog root. Also carries the parts as static members (`Dialog.Root`, `Dialog.Trigger`,
 * `Dialog.Content`, `Dialog.Header`, `Dialog.Footer`, `Dialog.Title`, `Dialog.Description`,
 * `Dialog.Close`). `Dialog.Content` is the sugar content (portal + overlay + content + close
 * button), like the flat `DialogContent`.
 */
export const Dialog = Object.assign(DialogComponent, {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Content: DialogContent,
  Header: DialogHeader,
  Footer: DialogFooter,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
});

export { useDialog } from "@kimak/headless-svelte";
export type {
  DialogCloseProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogHeaderProps,
  DialogRootProps as DialogProps,
  DialogTitleProps,
  DialogTriggerProps,
} from "@kimak/headless-svelte";
export type { DialogContentProps } from "./content.svelte";
export { dialogContentAttrs } from "./dialog-attrs.js";
