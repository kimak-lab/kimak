<script setup lang="ts">
import { ref } from "vue";
import { Slider } from "@kimak/ui-vue";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function formatPrice(value: number) {
  return currency.format(value);
}

const value = ref([300]);
</script>

<template>
  <div class="grid w-full max-w-sm gap-3">
    <p class="text-sm font-medium">Budget: {{ formatPrice(value[0] ?? 0) }}</p>
    <Slider
      v-model:value="value"
      aria-label="Budget"
      :min="0"
      :max="1000"
      :step="50"
      :get-aria-value-text="formatPrice"
    />
  </div>
</template>
