<script setup lang="ts">
import { Progress } from "@kimak/ui-vue";
</script>

<template>
  <Progress :value="42" aria-label="Uploading photos" class="w-60" />
  <span class="text-sm tabular-nums">42%</span>
</template>
