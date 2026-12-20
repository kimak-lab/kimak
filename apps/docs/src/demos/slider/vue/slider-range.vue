<script setup lang="ts">
import { ref } from "vue";
import { Slider } from "@kimak/ui-vue";

const thumbNames = ["Minimum price", "Maximum price"];
const value = ref([25, 75]);

function thumbProps(index: number) {
  return { "aria-label": thumbNames[index] };
}
</script>

<template>
  <div class="grid w-full max-w-sm gap-3">
    <p class="text-sm font-medium">Price: ${{ value[0] }} to ${{ value[1] }}</p>
    <Slider v-model:value="value" :thumb-props="thumbProps" />
  </div>
</template>
