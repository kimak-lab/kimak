<!--
  @component
  The dialog panel with its plumbing in one part: renders `DialogPortal` >
  `DialogOverlay` + `DialogContent`, and an empty close button as the last
  child of the panel (`showCloseButton`, named by `closeLabel`). Attributes go
  to the content; `overlayProps` go to the overlay. The overlay renders only
  while the dialog is modal. Mounted while open and until its exit animation
  finishes.
-->
<script lang="ts">
  import {
    DialogClose,
    DialogContent as DialogContentPart,
    DialogOverlay,
    DialogPortal,
    type DialogContentProps as HeadlessContentProps,
    type DialogOverlayProps,
  } from "@kimak/headless-svelte";

  /** Props of the sugar `DialogContent`: the headless content props plus the bundled parts' options. */
  export interface DialogContentProps extends HeadlessContentProps {
    /**
     * Renders a close button in the corner of the content. It is empty, so the recipe draws a
     * cross in it, and its accessible name is `closeLabel`.
     * @default true
     */
    showCloseButton?: boolean;
    /**
     * The accessible name of the corner close button.
     * @default "Close"
     */
    closeLabel?: string;
    /**
     * Portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /** Props forwarded to the backdrop, which a non-modal dialog does not render. */
    overlayProps?: Omit<DialogOverlayProps, "children" | "forceMount">;
  }

  let {
    children,
    showCloseButton = true,
    closeLabel = "Close",
    container = null,
    overlayProps = {},
    forceMount = false,
    ...props
  }: DialogContentProps = $props();
</script>

<DialogPortal {container}>
  <DialogOverlay {...overlayProps} {forceMount} />
  <DialogContentPart {...props} {forceMount}>
    {@render children?.()}
    {#if showCloseButton}
      <DialogClose aria-label={closeLabel} />
    {/if}
  </DialogContentPart>
</DialogPortal>
