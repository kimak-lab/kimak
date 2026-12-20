<script setup lang="ts">
import { Toggle } from "@kimak/ui-vue";
import { CircleCheck } from "@lucide/vue";
</script>

<template>
  <Toggle>
    <CircleCheck aria-hidden="true" />
    Completed
  </Toggle>
</template>
