<script setup lang="ts">
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-vue";
import { TextAlignCenter, TextAlignEnd, TextAlignStart } from "@lucide/vue";
</script>

<template>
  <ToggleGroup aria-label="Text alignment" variant="outline" :default-value="['left']">
    <ToggleGroupItem value="left" aria-label="Align left">
      <TextAlignStart aria-hidden="true" />
    </ToggleGroupItem>
    <ToggleGroupItem value="center" aria-label="Align center">
      <TextAlignCenter aria-hidden="true" />
    </ToggleGroupItem>
    <ToggleGroupItem value="right" aria-label="Align right">
      <TextAlignEnd aria-hidden="true" />
    </ToggleGroupItem>
  </ToggleGroup>
</template>
