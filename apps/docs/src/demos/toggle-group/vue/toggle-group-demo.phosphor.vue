<script setup lang="ts">
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-vue";
import { PhTextAlignCenter, PhTextAlignLeft, PhTextAlignRight } from "@phosphor-icons/vue";
</script>

<template>
  <ToggleGroup aria-label="Text alignment" variant="outline" :default-value="['left']">
    <ToggleGroupItem value="left" aria-label="Align left">
      <PhTextAlignLeft aria-hidden="true" />
    </ToggleGroupItem>
    <ToggleGroupItem value="center" aria-label="Align center">
      <PhTextAlignCenter aria-hidden="true" />
    </ToggleGroupItem>
    <ToggleGroupItem value="right" aria-label="Align right">
      <PhTextAlignRight aria-hidden="true" />
    </ToggleGroupItem>
  </ToggleGroup>
</template>
