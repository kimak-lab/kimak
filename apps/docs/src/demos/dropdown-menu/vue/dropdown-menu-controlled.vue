<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
  buttonAttrs,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@kimak/ui-vue";

const open = ref(false);
const action = ref("none");
</script>

<template>
  <DropdownMenu v-model:open="open">
    <DropdownMenuTrigger v-bind="buttonAttrs({ variant: 'outline' })">Actions</DropdownMenuTrigger>
    <DropdownMenuContent class="w-40">
      <DropdownMenuItem @click="action = 'Copy'">Copy</DropdownMenuItem>
      <DropdownMenuItem @click="action = 'Paste'">Paste</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  <Button variant="ghost" @press="open = true">Open the menu</Button>
  <p class="text-sm text-muted-foreground">
    The menu is {{ open ? "open" : "closed" }}. Last action: {{ action }}.
  </p>
</template>
