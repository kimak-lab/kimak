<!-- One part, rendered with no `ContextMenuRoot` above it. -->
<script lang="ts">
  import {
    ContextMenuCheckboxItem,
    ContextMenuContent,
    ContextMenuGroup,
    ContextMenuItem,
    ContextMenuItemIndicator,
    ContextMenuLabel,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuSeparator,
    ContextMenuShortcut,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubPositioner,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
  } from "../index.js";

  let { part }: { part: string } = $props();
</script>

{#if part === "ContextMenuTrigger"}
  <ContextMenuTrigger>Area</ContextMenuTrigger>
{:else if part === "ContextMenuPortal"}
  <ContextMenuPortal />
{:else if part === "ContextMenuPositioner"}
  <ContextMenuPositioner />
{:else if part === "ContextMenuContent"}
  <ContextMenuContent />
{:else if part === "ContextMenuItem"}
  <ContextMenuItem>Copy</ContextMenuItem>
{:else if part === "ContextMenuCheckboxItem"}
  <ContextMenuCheckboxItem>Copy</ContextMenuCheckboxItem>
{:else if part === "ContextMenuRadioGroup"}
  <ContextMenuRadioGroup />
{:else if part === "ContextMenuRadioItem"}
  <ContextMenuRadioItem value="a" />
{:else if part === "ContextMenuItemIndicator"}
  <ContextMenuItemIndicator />
{:else if part === "ContextMenuGroup"}
  <ContextMenuGroup />
{:else if part === "ContextMenuLabel"}
  <ContextMenuLabel>Group</ContextMenuLabel>
{:else if part === "ContextMenuSeparator"}
  <ContextMenuSeparator />
{:else if part === "ContextMenuShortcut"}
  <ContextMenuShortcut>⌘C</ContextMenuShortcut>
{:else if part === "ContextMenuSub"}
  <ContextMenuSub />
{:else if part === "ContextMenuSubTrigger"}
  <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
{:else if part === "ContextMenuSubPositioner"}
  <ContextMenuSubPositioner />
{:else if part === "ContextMenuSubContent"}
  <ContextMenuSubContent />
{/if}
