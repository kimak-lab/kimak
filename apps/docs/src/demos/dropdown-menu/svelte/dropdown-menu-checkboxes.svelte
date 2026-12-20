<script lang="ts">
  import {
    buttonAttrs,
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@kimak/ui-svelte";

  let statusBar = $state(true);
  let activityBar = $state(false);
  let panel = $state(false);
</script>

<DropdownMenu>
  <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>View</DropdownMenuTrigger>
  <DropdownMenuContent class="w-56">
    <DropdownMenuLabel>Appearance</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuCheckboxItem bind:checked={statusBar}>Status bar</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem bind:checked={activityBar}>Activity bar</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem bind:checked={panel}>Panel</DropdownMenuCheckboxItem>
  </DropdownMenuContent>
</DropdownMenu>
