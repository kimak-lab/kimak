<!--
  @component
  The alert dialog panel with its plumbing in one part: renders
  `AlertDialogPortal` > `AlertDialogOverlay` + `AlertDialogContent`. There is
  no close button in the corner: the dialog is left through `AlertDialogAction`
  or `AlertDialogCancel`. Attributes go to the content; `overlayProps` go to
  the overlay. Mounted while open and until its exit animation finishes.
-->
<script lang="ts">
  import {
    AlertDialogContent as AlertDialogContentPart,
    AlertDialogOverlay,
    AlertDialogPortal,
    type AlertDialogContentProps as HeadlessContentProps,
    type AlertDialogOverlayProps,
  } from "@kimak/headless-svelte/alert-dialog";

  /** Props of the sugar `AlertDialogContent`: the headless content props plus the bundled parts' options. */
  export interface AlertDialogContentProps extends HeadlessContentProps {
    /**
     * Portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /** Props forwarded to the backdrop. */
    overlayProps?: Omit<AlertDialogOverlayProps, "children" | "forceMount">;
  }

  let {
    children,
    container = null,
    overlayProps = {},
    forceMount = false,
    ...props
  }: AlertDialogContentProps = $props();
</script>

<AlertDialogPortal {container}>
  <AlertDialogOverlay {...overlayProps} {forceMount} />
  <AlertDialogContentPart {...props} {forceMount}>
    {@render children?.()}
  </AlertDialogContentPart>
</AlertDialogPortal>
