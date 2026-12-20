<script lang="ts">
  import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
    type DropdownMenuProps,
  } from "../index.js";

  let {
    showArrow = false,
    ...rootProps
  }: Omit<DropdownMenuProps, "children"> & { showArrow?: boolean } = $props();
</script>

<DropdownMenu {...rootProps}>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuContent class="panel" {showArrow}>
    <DropdownMenuGroup>
      <DropdownMenuLabel inset>Edit</DropdownMenuLabel>
      <DropdownMenuItem inset>
        Copy
        <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuCheckboxItem checked>Toolbar</DropdownMenuCheckboxItem>
    <DropdownMenuRadioGroup value="small">
      <DropdownMenuRadioItem value="small">Small</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="large">Large</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger inset>More</DropdownMenuSubTrigger>
      <DropdownMenuSubContent class="sub-panel">
        <DropdownMenuItem>Print</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  </DropdownMenuContent>
</DropdownMenu>
