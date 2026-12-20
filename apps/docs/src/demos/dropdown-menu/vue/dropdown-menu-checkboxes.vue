<script setup lang="ts">
import { ref } from "vue";
import {
  buttonAttrs,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@kimak/ui-vue";

const statusBar = ref(true);
const activityBar = ref(false);
const panel = ref(false);
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger v-bind="buttonAttrs({ variant: 'outline' })">View</DropdownMenuTrigger>
    <DropdownMenuContent class="w-56">
      <DropdownMenuLabel>Appearance</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuCheckboxItem v-model:checked="statusBar">Status bar</DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem v-model:checked="activityBar">
        Activity bar
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem v-model:checked="panel">Panel</DropdownMenuCheckboxItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
