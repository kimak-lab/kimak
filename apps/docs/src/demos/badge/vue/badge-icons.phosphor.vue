<script setup lang="ts">
import { Badge } from "@kimak/ui-vue";
import { PhArrowUpRight, PhCheckCircle } from "@phosphor-icons/vue";
</script>

<template>
  <Badge variant="secondary">
    <PhCheckCircle data-icon="inline-start" aria-hidden="true" />
    Verified
  </Badge>
  <Badge variant="outline">
    Trending
    <PhArrowUpRight data-icon="inline-end" aria-hidden="true" />
  </Badge>
</template>
