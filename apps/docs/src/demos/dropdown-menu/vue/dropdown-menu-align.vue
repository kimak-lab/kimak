<script setup lang="ts">
import {
  buttonAttrs,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@kimak/ui-vue";

const placements = [
  { label: "Top", side: "top", align: "center" },
  { label: "Right", side: "right", align: "start" },
  { label: "Bottom end", side: "bottom", align: "end" },
  { label: "Left", side: "left", align: "start" },
] as const;
</script>

<template>
  <DropdownMenu
    v-for="{ label, side, align } in placements"
    :key="label"
    :side="side"
    :align="align"
  >
    <DropdownMenuTrigger v-bind="buttonAttrs({ variant: 'outline' })">{{
      label
    }}</DropdownMenuTrigger>
    <DropdownMenuContent class="w-32">
      <DropdownMenuItem>Copy</DropdownMenuItem>
      <DropdownMenuItem>Paste</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
