<script setup lang="ts">
import { ref } from "vue";
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-vue";

const value = ref<string[]>(["center"]);
</script>

<template>
  <ToggleGroup v-model:value="value" aria-label="Text alignment" variant="outline">
    <ToggleGroupItem value="left">Left</ToggleGroupItem>
    <ToggleGroupItem value="center">Center</ToggleGroupItem>
    <ToggleGroupItem value="right">Right</ToggleGroupItem>
  </ToggleGroup>
  <p class="text-sm text-muted-foreground">Alignment: {{ value[0] ?? "none" }}.</p>
</template>
