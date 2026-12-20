<!-- One part, rendered with no `DropdownMenuRoot` above it. -->
<script lang="ts">
  import {
    DropdownMenuArrow,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPositioner,
    DropdownMenuRadioGroup,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuTrigger,
  } from "../index.js";

  let { part }: { part: string } = $props();
</script>

{#if part === "DropdownMenuTrigger"}
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
{:else if part === "DropdownMenuPositioner"}
  <DropdownMenuPositioner />
{:else if part === "DropdownMenuContent"}
  <DropdownMenuContent />
{:else if part === "DropdownMenuArrow"}
  <DropdownMenuArrow />
{:else if part === "DropdownMenuItem"}
  <DropdownMenuItem>Copy</DropdownMenuItem>
{:else if part === "DropdownMenuCheckboxItem"}
  <DropdownMenuCheckboxItem>Copy</DropdownMenuCheckboxItem>
{:else if part === "DropdownMenuRadioGroup"}
  <DropdownMenuRadioGroup />
{:else if part === "DropdownMenuGroup"}
  <DropdownMenuGroup />
{:else if part === "DropdownMenuLabel"}
  <DropdownMenuLabel>Group</DropdownMenuLabel>
{:else if part === "DropdownMenuSeparator"}
  <DropdownMenuSeparator />
{:else if part === "DropdownMenuSub"}
  <DropdownMenuSub />
{/if}
