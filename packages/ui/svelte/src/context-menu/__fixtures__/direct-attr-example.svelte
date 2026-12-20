<script lang="ts">
  import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger,
  } from "../index.js";
</script>

<ContextMenu>
  <ContextMenuTrigger>Canvas</ContextMenuTrigger>
  <ContextMenuContent aria-label="Actions">
    <ContextMenuItem variant="destructive" data-variant="default">Delete</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
