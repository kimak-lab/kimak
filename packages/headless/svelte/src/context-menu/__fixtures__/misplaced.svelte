<!-- A part inside a context menu root but outside the part it needs, or a context menu part
     inside a dropdown menu root. -->
<script lang="ts">
  import { DropdownMenuRoot } from "../../dropdown-menu/index.js";
  import {
    ContextMenuItem,
    ContextMenuItemIndicator,
    ContextMenuRadioItem,
    ContextMenuRoot,
    ContextMenuSubContent,
    ContextMenuSubPositioner,
    ContextMenuSubTrigger,
  } from "../index.js";

  let {
    part,
  }: {
    part:
      | "sub-trigger"
      | "sub-positioner"
      | "sub-content"
      | "radio-item"
      | "item-indicator"
      | "in-dropdown-menu";
  } = $props();
</script>

{#if part === "in-dropdown-menu"}
  <DropdownMenuRoot>
    <ContextMenuItem>Copy</ContextMenuItem>
  </DropdownMenuRoot>
{:else}
  <ContextMenuRoot>
    {#if part === "sub-trigger"}
      <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
    {:else if part === "sub-positioner"}
      <ContextMenuSubPositioner />
    {:else if part === "sub-content"}
      <ContextMenuSubContent />
    {:else if part === "radio-item"}
      <ContextMenuRadioItem value="a">A</ContextMenuRadioItem>
    {:else}
      <ContextMenuItemIndicator />
    {/if}
  </ContextMenuRoot>
{/if}
