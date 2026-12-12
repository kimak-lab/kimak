<script setup lang="ts">
import { Badge } from "@kimak/ui-vue";
import { RiArrowRightUpLine, RiCheckboxCircleLine } from "@remixicon/vue";
</script>

<template>
  <Badge variant="secondary">
    <RiCheckboxCircleLine data-icon="inline-start" aria-hidden="true" />
    Verified
  </Badge>
  <Badge variant="outline">
    Trending
    <RiArrowRightUpLine data-icon="inline-end" aria-hidden="true" />
  </Badge>
</template>
