<script setup lang="ts">
import { Button } from "@kimak/ui-vue";
import { RiArrowRightSLine, RiSaveLine, RiSettings3Line } from "@remixicon/vue";
</script>

<template>
  <Button>
    <RiSaveLine data-icon="inline-start" aria-hidden="true" />
    Save
  </Button>
  <Button variant="outline">
    Next
    <RiArrowRightSLine data-icon="inline-end" aria-hidden="true" />
  </Button>
  <Button size="icon" aria-label="Settings">
    <RiSettings3Line aria-hidden="true" />
  </Button>
</template>
