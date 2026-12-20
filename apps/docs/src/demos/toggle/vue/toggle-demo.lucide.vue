<script setup lang="ts">
import { Toggle } from "@kimak/ui-vue";
import { Info } from "@lucide/vue";
</script>

<template>
  <Toggle variant="outline" aria-label="Show details">
    <Info aria-hidden="true" />
  </Toggle>
</template>
