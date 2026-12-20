<script setup lang="ts">
import { ref } from "vue";
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-vue";

const value = ref<string[]>(["week"]);

// Pressing the pressed item asks for an empty value. Ignore it, so one item stays on.
function onValueChange(next: string[]) {
  if (next.length > 0) value.value = next;
}
</script>

<template>
  <ToggleGroup
    aria-label="Calendar view"
    variant="outline"
    :value="value"
    @update:value="onValueChange"
  >
    <ToggleGroupItem value="day">Day</ToggleGroupItem>
    <ToggleGroupItem value="week">Week</ToggleGroupItem>
    <ToggleGroupItem value="month">Month</ToggleGroupItem>
  </ToggleGroup>
</template>
