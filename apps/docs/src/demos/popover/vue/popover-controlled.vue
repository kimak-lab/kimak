<script setup lang="ts">
import { ref } from "vue";
import { buttonAttrs, Popover, PopoverContent, PopoverTrigger } from "@kimak/ui-vue";

const open = ref(false);
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger v-bind="buttonAttrs({ variant: 'outline' })">
      {{ open ? "Close" : "Open" }}
    </PopoverTrigger>
    <PopoverContent>
      <button type="button" v-bind="buttonAttrs({ size: 'sm' })" @click="open = false">
        Close from content
      </button>
    </PopoverContent>
  </Popover>
</template>
