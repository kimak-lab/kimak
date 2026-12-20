<script setup lang="ts">
import { computed, ref, watchEffect } from "vue";
import { Button, Progress } from "@kimak/ui-vue";

const value = ref(0);
const complete = computed(() => value.value >= 100);

watchEffect((onCleanup) => {
  if (value.value >= 100) return;
  const timer = setTimeout(() => (value.value += 10), 400);
  onCleanup(() => clearTimeout(timer));
});
</script>

<template>
  <Progress :value="value" aria-label="Uploading photos" class="w-60" />
  <span class="w-10 text-sm tabular-nums">{{ value }}%</span>
  <span role="status" class="sr-only">{{ complete ? "Upload complete" : "" }}</span>
  <Button variant="outline" size="sm" @click="value = 0">Restart</Button>
</template>
