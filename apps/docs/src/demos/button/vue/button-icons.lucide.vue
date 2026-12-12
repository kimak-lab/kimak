<script setup lang="ts">
import { Button } from "@kimak/ui-vue";
import { ChevronRight, Save, Settings } from "@lucide/vue";
</script>

<template>
  <Button>
    <Save data-icon="inline-start" aria-hidden="true" />
    Save
  </Button>
  <Button variant="outline">
    Next
    <ChevronRight data-icon="inline-end" aria-hidden="true" />
  </Button>
  <Button size="icon" aria-label="Settings">
    <Settings aria-hidden="true" />
  </Button>
</template>
