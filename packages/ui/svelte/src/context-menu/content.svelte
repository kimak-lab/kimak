<!--
  @component
  The menu panel with its plumbing in one part: renders `ContextMenuPortal` >
  `ContextMenuPositioner` > `ContextMenuContent`. There is no arrow: the menu opens with its top
  start corner on the pointer. The content has no trigger to be labelled by, so pass an
  `aria-label`. Attributes other than `container`, `positionerProps`, and `forceMount` go to the
  content. Mounted while open and until its exit animation finishes.
-->
<script lang="ts">
  import {
    ContextMenuContent as ContextMenuContentPart,
    ContextMenuPortal,
    ContextMenuPositioner,
    type ContextMenuContentProps as HeadlessContentProps,
    type ContextMenuPositionerProps,
  } from "@kimak/headless-svelte/context-menu";

  /** Props of the sugar `ContextMenuContent`: the headless content props plus the bundled parts' options. */
  export interface ContextMenuContentProps extends HeadlessContentProps {
    /**
     * The portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /** Props forwarded to the positioner `<div>` that wraps the content. */
    positionerProps?: Omit<ContextMenuPositionerProps, "children" | "forceMount">;
  }

  let {
    children,
    container = null,
    positionerProps = {},
    forceMount = false,
    ...props
  }: ContextMenuContentProps = $props();
</script>

<ContextMenuPortal {container}>
  <ContextMenuPositioner {...positionerProps} {forceMount}>
    <ContextMenuContentPart {...props} {forceMount}>
      {@render children?.()}
    </ContextMenuContentPart>
  </ContextMenuPositioner>
</ContextMenuPortal>
