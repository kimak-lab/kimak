<!--
  @component
  The popover content with its portal and positioner in one part: renders
  `Portal` > `PopoverPositioner` > `PopoverContent`. Pass `portalled={false}`
  to render in place. Attributes go to the content; `positionerProps` go to
  the positioner. Mounted while open and until its exit animation finishes.
-->
<script lang="ts">
  import {
    Portal,
    PopoverContent,
    PopoverPositioner,
    type PopoverContentProps as HeadlessContentProps,
    type PopoverPositionerProps,
  } from "@kimak/headless-svelte";

  /** Props of the sugar `PopoverContent`: the headless content props plus the bundled wrappers. */
  export interface PopoverContentProps extends HeadlessContentProps {
    /**
     * Renders into a portal so the content escapes ancestors that clip it.
     * @default true
     */
    portalled?: boolean;
    /**
     * Portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /** Props forwarded to the positioner wrapper. */
    positionerProps?: Omit<PopoverPositionerProps, "children" | "forceMount">;
  }

  let {
    children,
    portalled = true,
    container = null,
    positionerProps = {},
    forceMount = false,
    ...props
  }: PopoverContentProps = $props();
</script>

{#snippet tree()}
  <PopoverPositioner {...positionerProps} {forceMount}>
    <PopoverContent {...props} {forceMount}>
      {@render children?.()}
    </PopoverContent>
  </PopoverPositioner>
{/snippet}

{#if portalled}
  <Portal {container}>{@render tree()}</Portal>
{:else}
  {@render tree()}
{/if}
