import AlertDialogAction from "./action.svelte";
import AlertDialogCancel from "./cancel.svelte";
import AlertDialogContent from "./content.svelte";
import AlertDialogDescription from "./description.svelte";
import AlertDialogFooter from "./footer.svelte";
import AlertDialogHeader from "./header.svelte";
import AlertDialogOverlay from "./overlay.svelte";
import AlertDialogPortal from "./portal.svelte";
import AlertDialogRoot from "./root.svelte";
import AlertDialogTitle from "./title.svelte";
import AlertDialogTrigger from "./trigger.svelte";

export {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
};

/**
 * The alert dialog parts as one namespace: `AlertDialog.Root`, `AlertDialog.Trigger`,
 * `AlertDialog.Portal`, `AlertDialog.Overlay`, `AlertDialog.Content`, `AlertDialog.Header`,
 * `AlertDialog.Title`, `AlertDialog.Description`, `AlertDialog.Footer`, `AlertDialog.Action`,
 * `AlertDialog.Cancel`.
 */
export const AlertDialog = {
  Root: AlertDialogRoot,
  Trigger: AlertDialogTrigger,
  Portal: AlertDialogPortal,
  Overlay: AlertDialogOverlay,
  Content: AlertDialogContent,
  Header: AlertDialogHeader,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Footer: AlertDialogFooter,
  Action: AlertDialogAction,
  Cancel: AlertDialogCancel,
};

export { useAlertDialog } from "./context.js";
export type {
  AlertDialogActionProps,
  AlertDialogCancelProps,
  AlertDialogContentProps,
  AlertDialogDescriptionProps,
  AlertDialogFooterProps,
  AlertDialogHeaderProps,
  AlertDialogOverlayProps,
  AlertDialogPortalProps,
  AlertDialogRootProps,
  AlertDialogTitleProps,
  AlertDialogTriggerProps,
} from "./types.js";
export { alertDialogAnatomy } from "@kimak/spec";
