<!--
  @component
  The submenu panel with its plumbing in one part: renders `ContextMenuPortal` >
  `ContextMenuSubPositioner` > `ContextMenuSubContent`. Attributes other than `container`,
  `positionerProps`, and `forceMount` go to the sub content. Mounted while the submenu is open
  and until its exit animation finishes.
-->
<script lang="ts">
  import {
    ContextMenuPortal,
    ContextMenuSubContent as ContextMenuSubContentPart,
    ContextMenuSubPositioner,
    type ContextMenuSubContentProps as ContextMenuSubContentPartProps,
    type ContextMenuSubPositionerProps,
  } from "@kimak/headless-svelte/context-menu";

  /** Props of the sugar `ContextMenuSubContent`: the headless sub content props plus the bundled parts' options. */
  export interface ContextMenuSubContentProps extends ContextMenuSubContentPartProps {
    /**
     * The portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /** Props forwarded to the sub positioner `<div>` that wraps the content. */
    positionerProps?: Omit<ContextMenuSubPositionerProps, "children" | "forceMount">;
  }

  let {
    children,
    container = null,
    positionerProps = {},
    forceMount = false,
    ...props
  }: ContextMenuSubContentProps = $props();
</script>

<ContextMenuPortal {container}>
  <ContextMenuSubPositioner {...positionerProps} {forceMount}>
    <ContextMenuSubContentPart {...props} {forceMount}>
      {@render children?.()}
    </ContextMenuSubContentPart>
  </ContextMenuSubPositioner>
</ContextMenuPortal>
