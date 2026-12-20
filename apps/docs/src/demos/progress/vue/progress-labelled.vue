<script setup lang="ts">
import { useId } from "vue";
import { Progress } from "@kimak/ui-vue";

const labelId = useId();
</script>

<template>
  <div class="grid w-60 gap-2 text-sm">
    <div class="flex justify-between">
      <span :id="labelId">Storage used</span>
      <span class="text-muted-foreground tabular-nums">64%</span>
    </div>
    <Progress :value="64" :aria-labelledby="labelId" />
  </div>
</template>
