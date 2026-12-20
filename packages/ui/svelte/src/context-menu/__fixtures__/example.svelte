<script lang="ts">
  import {
    ContextMenu,
    ContextMenuCheckboxItem,
    ContextMenuContent,
    ContextMenuGroup,
    ContextMenuItem,
    ContextMenuLabel,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuSeparator,
    ContextMenuShortcut,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
    type ContextMenuProps,
  } from "../index.js";

  let props: Omit<ContextMenuProps, "children"> = $props();
</script>

<ContextMenu {...props}>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <ContextMenuContent class="panel" aria-label="Canvas actions">
    <ContextMenuGroup>
      <ContextMenuLabel inset>Edit</ContextMenuLabel>
      <ContextMenuItem inset>
        Copy
        <ContextMenuShortcut>⌘C</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
    </ContextMenuGroup>
    <ContextMenuSeparator />
    <ContextMenuCheckboxItem checked>Toolbar</ContextMenuCheckboxItem>
    <ContextMenuRadioGroup value="small">
      <ContextMenuRadioItem value="small">Small</ContextMenuRadioItem>
      <ContextMenuRadioItem value="large">Large</ContextMenuRadioItem>
    </ContextMenuRadioGroup>
    <ContextMenuSub>
      <ContextMenuSubTrigger inset>More</ContextMenuSubTrigger>
      <ContextMenuSubContent class="sub-panel">
        <ContextMenuItem>Print</ContextMenuItem>
      </ContextMenuSubContent>
    </ContextMenuSub>
  </ContextMenuContent>
</ContextMenu>
