<!--
  @component
  The tooltip bubble with its plumbing in one part: renders `TooltipPortal` >
  `TooltipPositioner` > `TooltipContent` and a `TooltipArrow` (`showArrow`). `side`, `align`, and
  `sideOffset` are props of the root. Attributes other than `container`, `showArrow`, and
  `forceMount` go to the content. Mounted while open and until its exit animation finishes.
-->
<script lang="ts">
  import {
    TooltipArrow,
    TooltipContent as TooltipContentPart,
    TooltipPortal,
    TooltipPositioner,
    type TooltipContentProps as HeadlessContentProps,
  } from "@kimak/headless-svelte";

  /** Props of the sugar `TooltipContent`: the headless content props plus the bundled parts' options. */
  export interface TooltipContentProps extends HeadlessContentProps {
    /**
     * Portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /**
     * Renders an arrow that points at the trigger.
     * @default true
     */
    showArrow?: boolean;
  }

  let {
    children,
    container = null,
    showArrow = true,
    forceMount = false,
    ...props
  }: TooltipContentProps = $props();
</script>

<TooltipPortal {container}>
  <TooltipPositioner {forceMount}>
    <TooltipContentPart {...props} {forceMount}>
      {@render children?.()}
      {#if showArrow}
        <TooltipArrow />
      {/if}
    </TooltipContentPart>
  </TooltipPositioner>
</TooltipPortal>
