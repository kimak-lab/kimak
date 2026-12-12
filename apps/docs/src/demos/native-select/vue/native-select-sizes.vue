<script setup lang="ts">
import { NativeSelect } from "@kimak/ui-vue";
</script>

<template>
  <NativeSelect size="sm" aria-label="Small">
    <option>Small</option>
  </NativeSelect>
  <NativeSelect aria-label="Medium">
    <option>Medium</option>
  </NativeSelect>
  <NativeSelect size="lg" aria-label="Large">
    <option>Large</option>
  </NativeSelect>
</template>
