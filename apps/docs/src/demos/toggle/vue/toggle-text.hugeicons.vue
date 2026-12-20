<script setup lang="ts">
import { Toggle } from "@kimak/ui-vue";
import { HugeiconsIcon } from "@hugeicons/vue";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
</script>

<template>
  <Toggle>
    <HugeiconsIcon :icon="CheckmarkCircle02Icon" aria-hidden="true" />
    Completed
  </Toggle>
</template>
