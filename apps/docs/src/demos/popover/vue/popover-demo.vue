<script setup lang="ts">
import {
  buttonAttrs,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@kimak/ui-vue";
</script>

<template>
  <Popover>
    <PopoverTrigger v-bind="buttonAttrs({ variant: 'outline' })">Open popover</PopoverTrigger>
    <PopoverContent class="w-72">
      <PopoverTitle>Dimensions</PopoverTitle>
      <PopoverDescription>Set the dimensions for the layer.</PopoverDescription>
      <div class="mt-3 flex justify-end">
        <PopoverClose v-bind="buttonAttrs({ size: 'sm' })">Done</PopoverClose>
      </div>
    </PopoverContent>
  </Popover>
</template>
