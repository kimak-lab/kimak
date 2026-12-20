<script setup lang="ts">
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-vue";
</script>

<template>
  <ToggleGroup aria-label="Disabled group" variant="outline" disabled :default-value="['left']">
    <ToggleGroupItem value="left">Left</ToggleGroupItem>
    <ToggleGroupItem value="center">Center</ToggleGroupItem>
    <ToggleGroupItem value="right">Right</ToggleGroupItem>
  </ToggleGroup>
  <ToggleGroup aria-label="Disabled item" variant="outline" :default-value="['left']">
    <ToggleGroupItem value="left">Left</ToggleGroupItem>
    <ToggleGroupItem value="center" disabled>Center</ToggleGroupItem>
    <ToggleGroupItem value="right">Right</ToggleGroupItem>
  </ToggleGroup>
</template>
