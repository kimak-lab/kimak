<!--
  @component
  The sheet panel with its plumbing in one part: renders `SheetPortal` >
  `SheetOverlay` + `SheetContent`, fixed to `side`, and an empty close button
  as the last child of the panel (`showCloseButton`, named by `closeLabel`).
  Attributes go to the content; `overlayProps` go to the overlay. The overlay
  renders only while the sheet is modal. Mounted while open and until its exit
  animation finishes.
-->
<script lang="ts">
  import {
    SheetClose,
    SheetContent as SheetContentPart,
    SheetOverlay,
    SheetPortal,
    type SheetContentProps as HeadlessContentProps,
    type SheetOverlayProps,
  } from "@kimak/headless-svelte/sheet";
  import { sheetContentAttrs, type SheetSide } from "./sheet-attrs.js";

  /** Props of the sugar `SheetContent`: the headless content props plus the bundled parts' options. */
  export interface SheetContentProps extends HeadlessContentProps {
    /**
     * The screen edge the sheet is attached to, written as `data-side`. The sides are physical:
     * `right` stays on the right in right-to-left text. A `data-side` attribute passed directly
     * wins.
     * @default "right"
     */
    side?: SheetSide;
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
    /** Props forwarded to the backdrop, which a non-modal sheet does not render. */
    overlayProps?: Omit<SheetOverlayProps, "children" | "forceMount">;
  }

  let {
    children,
    side,
    showCloseButton = true,
    closeLabel = "Close",
    container = null,
    overlayProps = {},
    forceMount = false,
    ...props
  }: SheetContentProps = $props();
</script>

<SheetPortal {container}>
  <SheetOverlay {...overlayProps} {forceMount} />
  <SheetContentPart {...sheetContentAttrs({ side })} {...props} {forceMount}>
    {@render children?.()}
    {#if showCloseButton}
      <SheetClose aria-label={closeLabel} />
    {/if}
  </SheetContentPart>
</SheetPortal>
