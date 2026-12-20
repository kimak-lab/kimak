<script setup lang="ts">
import { ref } from "vue";
import { Slider } from "@kimak/ui-vue";

const value = ref([21]);
</script>

<template>
  <div class="grid w-full max-w-sm gap-3">
    <p class="text-sm font-medium">Temperature: {{ value[0] }} °C</p>
    <Slider
      v-model:value="value"
      aria-label="Temperature"
      :min="16"
      :max="30"
      :step="0.5"
      :large-step="2"
    />
  </div>
</template>
