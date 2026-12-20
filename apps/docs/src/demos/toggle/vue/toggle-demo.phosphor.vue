<script setup lang="ts">
import { Toggle } from "@kimak/ui-vue";
import { PhInfo } from "@phosphor-icons/vue";
</script>

<template>
  <Toggle variant="outline" aria-label="Show details">
    <PhInfo aria-hidden="true" />
  </Toggle>
</template>
