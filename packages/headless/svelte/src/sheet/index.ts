import SheetClose from "./close.svelte";
import SheetContent from "./content.svelte";
import SheetDescription from "./description.svelte";
import SheetFooter from "./footer.svelte";
import SheetHeader from "./header.svelte";
import SheetOverlay from "./overlay.svelte";
import SheetPortal from "./portal.svelte";
import SheetRoot from "./root.svelte";
import SheetTitle from "./title.svelte";
import SheetTrigger from "./trigger.svelte";

export {
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetRoot,
  SheetTitle,
  SheetTrigger,
};

/**
 * The sheet parts as one namespace: `Sheet.Root`, `Sheet.Trigger`, `Sheet.Portal`,
 * `Sheet.Overlay`, `Sheet.Content`, `Sheet.Header`, `Sheet.Title`, `Sheet.Description`,
 * `Sheet.Footer`, `Sheet.Close`.
 */
export const Sheet = {
  Root: SheetRoot,
  Trigger: SheetTrigger,
  Portal: SheetPortal,
  Overlay: SheetOverlay,
  Content: SheetContent,
  Header: SheetHeader,
  Title: SheetTitle,
  Description: SheetDescription,
  Footer: SheetFooter,
  Close: SheetClose,
};

export { useSheet } from "./context.js";
export type {
  SheetCloseProps,
  SheetContentProps,
  SheetDescriptionProps,
  SheetFooterProps,
  SheetHeaderProps,
  SheetOverlayProps,
  SheetPortalProps,
  SheetRootProps,
  SheetTitleProps,
  SheetTriggerProps,
} from "./types.js";
export { sheetAnatomy } from "@kimak/spec";
