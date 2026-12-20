<script setup lang="ts">
import { Toggle } from "@kimak/ui-vue";
import { HugeiconsIcon } from "@hugeicons/vue";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
</script>

<template>
  <Toggle variant="outline" aria-label="Show details">
    <HugeiconsIcon :icon="InformationCircleIcon" aria-hidden="true" />
  </Toggle>
</template>
