<script setup lang="ts">
import { Skeleton } from "@kimak/ui-vue";
</script>

<template>
  <div aria-busy="true" class="flex items-center gap-4">
    <span class="sr-only">Loading profile…</span>
    <Skeleton class="size-12 rounded-full" />
    <div class="grid gap-2">
      <Skeleton class="h-4 w-56" />
      <Skeleton class="h-4 w-40" />
    </div>
  </div>
</template>
