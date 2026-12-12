<script setup lang="ts">
import { buttonAttrs, Popover, PopoverContent, PopoverTrigger } from "@kimak/ui-vue";

const sides = ["top", "right", "bottom", "left"] as const;
</script>

<template>
  <Popover v-for="side in sides" :key="side" :side="side">
    <PopoverTrigger v-bind="buttonAttrs({ variant: 'outline' })">{{ side }}</PopoverTrigger>
    <PopoverContent>
      <p class="text-sm">Placed on the {{ side }}.</p>
    </PopoverContent>
  </Popover>
</template>
