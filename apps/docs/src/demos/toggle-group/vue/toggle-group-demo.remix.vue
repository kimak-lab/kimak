<script setup lang="ts">
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-vue";
import { RiAlignCenter, RiAlignLeft, RiAlignRight } from "@remixicon/vue";
</script>

<template>
  <ToggleGroup aria-label="Text alignment" variant="outline" :default-value="['left']">
    <ToggleGroupItem value="left" aria-label="Align left">
      <RiAlignLeft aria-hidden="true" />
    </ToggleGroupItem>
    <ToggleGroupItem value="center" aria-label="Align center">
      <RiAlignCenter aria-hidden="true" />
    </ToggleGroupItem>
    <ToggleGroupItem value="right" aria-label="Align right">
      <RiAlignRight aria-hidden="true" />
    </ToggleGroupItem>
  </ToggleGroup>
</template>
