<script setup lang="ts">
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-vue";
import { IconAlignCenter, IconAlignLeft, IconAlignRight } from "@tabler/icons-vue";
</script>

<template>
  <ToggleGroup aria-label="Text alignment" variant="outline" :default-value="['left']">
    <ToggleGroupItem value="left" aria-label="Align left">
      <IconAlignLeft aria-hidden="true" />
    </ToggleGroupItem>
    <ToggleGroupItem value="center" aria-label="Align center">
      <IconAlignCenter aria-hidden="true" />
    </ToggleGroupItem>
    <ToggleGroupItem value="right" aria-label="Align right">
      <IconAlignRight aria-hidden="true" />
    </ToggleGroupItem>
  </ToggleGroup>
</template>
