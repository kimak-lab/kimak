<script setup lang="ts">
import { NativeSelect } from "@kimak/ui-vue";
</script>

<template>
  <NativeSelect aria-label="Status">
    <option value="" disabled selected>Select a status</option>
    <option value="todo">Todo</option>
    <option value="in-progress">In progress</option>
    <option value="done">Done</option>
    <option value="cancelled">Cancelled</option>
  </NativeSelect>
</template>
