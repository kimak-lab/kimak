<script lang="ts">
  import {
    Button,
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger,
  } from "@kimak/ui-svelte";

  let count = $state(0);
</script>

<ContextMenu modal={false}>
  <ContextMenuTrigger
    class="flex h-24 w-44 items-center justify-center rounded-lg border border-dashed text-sm"
  >
    Right click here
  </ContextMenuTrigger>
  <ContextMenuContent aria-label="Note" class="w-40">
    <ContextMenuItem>Copy</ContextMenuItem>
    <ContextMenuItem>Paste</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
<Button variant="outline" onPress={() => count++}>Pressed {count} times</Button>
