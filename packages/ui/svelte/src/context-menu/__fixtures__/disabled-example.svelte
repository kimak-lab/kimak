<script lang="ts">
  import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuGroup,
    ContextMenuItem,
    ContextMenuLabel,
    ContextMenuTrigger,
  } from "../index.js";
</script>

<ContextMenu>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <ContextMenuContent aria-label="Actions">
    <ContextMenuGroup>
      <ContextMenuLabel>Edit</ContextMenuLabel>
      <ContextMenuItem disabled variant="destructive">Delete</ContextMenuItem>
    </ContextMenuGroup>
  </ContextMenuContent>
</ContextMenu>
