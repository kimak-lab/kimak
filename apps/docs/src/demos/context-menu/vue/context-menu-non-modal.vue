<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@kimak/ui-vue";

const count = ref(0);
</script>

<template>
  <ContextMenu :modal="false">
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
  <Button variant="outline" @press="count++">Pressed {{ count }} times</Button>
</template>
