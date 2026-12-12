<script setup lang="ts">
import { Badge } from "@kimak/ui-vue";
import { ArrowUpRight, CircleCheck } from "@lucide/vue";
</script>

<template>
  <Badge variant="secondary">
    <CircleCheck data-icon="inline-start" aria-hidden="true" />
    Verified
  </Badge>
  <Badge variant="outline">
    Trending
    <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
  </Badge>
</template>
