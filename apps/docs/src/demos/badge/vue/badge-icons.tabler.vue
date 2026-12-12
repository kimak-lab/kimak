<script setup lang="ts">
import { Badge } from "@kimak/ui-vue";
import { IconArrowUpRight, IconCircleCheck } from "@tabler/icons-vue";
</script>

<template>
  <Badge variant="secondary">
    <IconCircleCheck data-icon="inline-start" aria-hidden="true" />
    Verified
  </Badge>
  <Badge variant="outline">
    Trending
    <IconArrowUpRight data-icon="inline-end" aria-hidden="true" />
  </Badge>
</template>
