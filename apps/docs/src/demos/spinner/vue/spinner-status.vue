<script setup lang="ts">
import { Spinner } from "@kimak/ui-vue";
</script>

<template>
  <div role="status" class="flex items-center gap-2 text-sm text-muted-foreground">
    <Spinner />
    Loading messages…
  </div>
</template>
