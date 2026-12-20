<script setup lang="ts">
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-vue";
</script>

<template>
  <ToggleGroup
    aria-label="Vertical alignment"
    variant="outline"
    orientation="vertical"
    :default-value="['middle']"
  >
    <ToggleGroupItem value="top">Top</ToggleGroupItem>
    <ToggleGroupItem value="middle">Middle</ToggleGroupItem>
    <ToggleGroupItem value="bottom">Bottom</ToggleGroupItem>
  </ToggleGroup>
</template>
