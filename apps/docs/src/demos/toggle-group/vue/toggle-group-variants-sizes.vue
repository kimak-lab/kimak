<script setup lang="ts">
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-vue";
</script>

<template>
  <ToggleGroup aria-label="Default" variant="default" :default-value="['day']">
    <ToggleGroupItem value="day">Day</ToggleGroupItem>
    <ToggleGroupItem value="week">Week</ToggleGroupItem>
  </ToggleGroup>
  <ToggleGroup aria-label="Outline" variant="outline" :default-value="['day']">
    <ToggleGroupItem value="day">Day</ToggleGroupItem>
    <ToggleGroupItem value="week">Week</ToggleGroupItem>
  </ToggleGroup>
  <ToggleGroup aria-label="Small" variant="outline" size="sm" :default-value="['day']">
    <ToggleGroupItem value="day">Day</ToggleGroupItem>
    <ToggleGroupItem value="week">Week</ToggleGroupItem>
  </ToggleGroup>
  <ToggleGroup aria-label="Large" variant="outline" size="lg" :default-value="['day']">
    <ToggleGroupItem value="day">Day</ToggleGroupItem>
    <ToggleGroupItem value="week">Week</ToggleGroupItem>
  </ToggleGroup>
</template>
