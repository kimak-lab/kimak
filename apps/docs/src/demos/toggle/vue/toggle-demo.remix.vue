<script setup lang="ts">
import { Toggle } from "@kimak/ui-vue";
import { RiInformationLine } from "@remixicon/vue";
</script>

<template>
  <Toggle variant="outline" aria-label="Show details">
    <RiInformationLine aria-hidden="true" />
  </Toggle>
</template>
