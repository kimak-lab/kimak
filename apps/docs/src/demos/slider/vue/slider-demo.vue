<script setup lang="ts">
import { ref, useId } from "vue";
import { Label, Slider } from "@kimak/ui-vue";

const id = useId();
const value = ref([50]);
</script>

<template>
  <div class="grid w-full max-w-sm gap-3">
    <div class="flex items-center justify-between">
      <Label :id="id">Volume</Label>
      <output class="text-sm text-muted-foreground">{{ value[0] }}</output>
    </div>
    <Slider v-model:value="value" :aria-labelledby="id" />
  </div>
</template>
