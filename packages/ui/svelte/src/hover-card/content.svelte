<!--
  @component
  The card with its plumbing in one part: renders `HoverCardPortal` > `HoverCardPositioner` >
  `HoverCardContent`, and a `HoverCardArrow` when `showArrow` is set. `side`, `align`, and
  `sideOffset` are props of the root. Pass `portalled={false}` to render next to the trigger, so
  Tab from the trigger reaches the links in the card. Attributes other than `portalled`,
  `container`, `showArrow`, and `forceMount` go to the content. Mounted while open and until its
  exit animation finishes.
-->
<script lang="ts">
  import {
    HoverCardArrow,
    HoverCardContent as HoverCardContentPart,
    HoverCardPortal,
    HoverCardPositioner,
    type HoverCardContentProps as HeadlessContentProps,
  } from "@kimak/headless-svelte";

  /** Props of the sugar `HoverCardContent`: the headless content props plus the bundled parts' options. */
  export interface HoverCardContentProps extends HeadlessContentProps {
    /**
     * Renders into a portal so the card escapes ancestors that clip it. With `false` the card
     * renders next to the trigger, so Tab from the trigger reaches the links inside it.
     * @default true
     */
    portalled?: boolean;
    /**
     * Portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /**
     * Renders an arrow that points at the trigger.
     * @default false
     */
    showArrow?: boolean;
  }

  let {
    children,
    portalled = true,
    container = null,
    showArrow = false,
    forceMount = false,
    ...props
  }: HoverCardContentProps = $props();
</script>

{#snippet tree()}
  <HoverCardPositioner {forceMount}>
    <HoverCardContentPart {...props} {forceMount}>
      {@render children?.()}
      {#if showArrow}
        <HoverCardArrow />
      {/if}
    </HoverCardContentPart>
  </HoverCardPositioner>
{/snippet}

{#if portalled}
  <HoverCardPortal {container}>{@render tree()}</HoverCardPortal>
{:else}
  {@render tree()}
{/if}
