<script setup lang="ts">
import { Button } from "@kimak/ui-vue";
import { PhCaretRight, PhFloppyDisk, PhGear } from "@phosphor-icons/vue";
</script>

<template>
  <Button>
    <PhFloppyDisk data-icon="inline-start" aria-hidden="true" />
    Save
  </Button>
  <Button variant="outline">
    Next
    <PhCaretRight data-icon="inline-end" aria-hidden="true" />
  </Button>
  <Button size="icon" aria-label="Settings">
    <PhGear aria-hidden="true" />
  </Button>
</template>
