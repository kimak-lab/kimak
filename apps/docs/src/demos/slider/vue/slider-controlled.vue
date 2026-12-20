<script setup lang="ts">
import { ref } from "vue";
import { Slider } from "@kimak/ui-vue";

const value = ref([40]);
const committed = ref([40]);
</script>

<template>
  <div class="grid w-full max-w-sm gap-3">
    <Slider
      v-model:value="value"
      aria-label="Brightness"
      @value-commit="(next: number[]) => (committed = next)"
    />
    <p class="text-sm text-muted-foreground">
      Value: {{ value[0] }}. Committed: {{ committed[0] }}.
    </p>
  </div>
</template>
