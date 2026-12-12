<script setup lang="ts">
import { Button } from "@kimak/ui-vue";
import { IconChevronRight, IconDeviceFloppy, IconSettings } from "@tabler/icons-vue";
</script>

<template>
  <Button>
    <IconDeviceFloppy data-icon="inline-start" aria-hidden="true" />
    Save
  </Button>
  <Button variant="outline">
    Next
    <IconChevronRight data-icon="inline-end" aria-hidden="true" />
  </Button>
  <Button size="icon" aria-label="Settings">
    <IconSettings aria-hidden="true" />
  </Button>
</template>
