<!--
  @component
  The menu panel with its plumbing in one part: renders `DropdownMenuPortal` >
  `DropdownMenuPositioner` > `DropdownMenuContent`, and a `DropdownMenuArrow` next to the content
  when `showArrow` is set, so the content's own scrolling does not clip it. `side`, `align`, and
  `sideOffset` are props of the root. Attributes other than `container`, `showArrow`,
  `positionerProps`, and `forceMount` go to the content. Mounted while open and until its exit
  animation finishes.
-->
<script lang="ts">
  import {
    DropdownMenuArrow,
    DropdownMenuContent as DropdownMenuContentPart,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    type DropdownMenuContentProps as HeadlessContentProps,
    type DropdownMenuPositionerProps,
  } from "@kimak/headless-svelte/dropdown-menu";

  /** Props of the sugar `DropdownMenuContent`: the headless content props plus the bundled parts' options. */
  export interface DropdownMenuContentProps extends HeadlessContentProps {
    /**
     * The portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /**
     * Renders an arrow that points at the trigger. It sits in the positioner next to the content,
     * so the content's own scrolling does not clip it.
     * @default false
     */
    showArrow?: boolean;
    /** Props forwarded to the positioner `<div>` that wraps the content. */
    positionerProps?: Omit<DropdownMenuPositionerProps, "children" | "forceMount">;
  }

  let {
    children,
    container = null,
    showArrow = false,
    positionerProps = {},
    forceMount = false,
    ...props
  }: DropdownMenuContentProps = $props();
</script>

<DropdownMenuPortal {container}>
  <DropdownMenuPositioner {...positionerProps} {forceMount}>
    <DropdownMenuContentPart {...props} {forceMount}>
      {@render children?.()}
    </DropdownMenuContentPart>
    {#if showArrow}
      <DropdownMenuArrow />
    {/if}
  </DropdownMenuPositioner>
</DropdownMenuPortal>
