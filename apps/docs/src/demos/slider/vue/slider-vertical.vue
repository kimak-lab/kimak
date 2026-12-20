<script setup lang="ts">
import { Slider } from "@kimak/ui-vue";
</script>

<template>
  <div class="flex h-48 gap-8">
    <Slider orientation="vertical" aria-label="Bass" :default-value="[70]" />
    <Slider orientation="vertical" aria-label="Mid" :default-value="[50]" />
    <Slider orientation="vertical" aria-label="Treble" :default-value="[30]" />
  </div>
</template>
