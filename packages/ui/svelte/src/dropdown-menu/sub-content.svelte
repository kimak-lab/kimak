<!--
  @component
  The submenu panel with its plumbing in one part: renders `DropdownMenuPortal` >
  `DropdownMenuSubPositioner` > `DropdownMenuSubContent`. Attributes other than `container`,
  `positionerProps`, and `forceMount` go to the sub content. Mounted while the submenu is open
  and until its exit animation finishes.
-->
<script lang="ts">
  import {
    DropdownMenuPortal,
    DropdownMenuSubContent as DropdownMenuSubContentPart,
    DropdownMenuSubPositioner,
    type DropdownMenuSubContentProps as DropdownMenuSubContentPartProps,
    type DropdownMenuSubPositionerProps,
  } from "@kimak/headless-svelte/dropdown-menu";

  /** Props of the sugar `DropdownMenuSubContent`: the headless sub content props plus the bundled parts' options. */
  export interface DropdownMenuSubContentProps extends DropdownMenuSubContentPartProps {
    /**
     * The portal target.
     * @default document.body
     */
    container?: HTMLElement | null;
    /** Props forwarded to the sub positioner `<div>` that wraps the content. */
    positionerProps?: Omit<DropdownMenuSubPositionerProps, "children" | "forceMount">;
  }

  let {
    children,
    container = null,
    positionerProps = {},
    forceMount = false,
    ...props
  }: DropdownMenuSubContentProps = $props();
</script>

<DropdownMenuPortal {container}>
  <DropdownMenuSubPositioner {...positionerProps} {forceMount}>
    <DropdownMenuSubContentPart {...props} {forceMount}>
      {@render children?.()}
    </DropdownMenuSubContentPart>
  </DropdownMenuSubPositioner>
</DropdownMenuPortal>
