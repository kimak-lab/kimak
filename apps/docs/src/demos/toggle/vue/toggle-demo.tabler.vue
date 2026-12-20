<script setup lang="ts">
import { Toggle } from "@kimak/ui-vue";
import { IconInfoCircle } from "@tabler/icons-vue";
</script>

<template>
  <Toggle variant="outline" aria-label="Show details">
    <IconInfoCircle aria-hidden="true" />
  </Toggle>
</template>
