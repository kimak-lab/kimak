<script setup lang="ts">
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@kimak/ui-vue";
</script>

<template>
  <ContextMenu>
    <ContextMenuTrigger
      class="flex h-24 w-44 items-center justify-center rounded-lg border border-dashed text-sm"
    >
      Kimak menu
    </ContextMenuTrigger>
    <ContextMenuContent aria-label="Notes" class="w-40">
      <ContextMenuItem>Copy</ContextMenuItem>
      <ContextMenuItem>Paste</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
  <ContextMenu>
    <ContextMenuTrigger
      disabled
      class="flex h-24 w-44 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground"
    >
      Browser menu
    </ContextMenuTrigger>
    <ContextMenuContent aria-label="Notes">
      <ContextMenuItem>Copy</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
</template>
