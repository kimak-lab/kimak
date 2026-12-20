<script lang="ts">
import { createToaster, createToastFunction } from "@kimak/ui-vue";

const toaster = createToaster({ max: 3 });
const toast = createToastFunction(toaster);

function showMany() {
  for (let index = 1; index <= 6; index += 1) {
    toast({ title: `Message ${index}`, duration: 3000 });
  }
}
</script>

<script setup lang="ts">
import { Button, Toaster } from "@kimak/ui-vue";
</script>

<template>
  <Button variant="outline" @click="showMany">Show six toasts</Button>
  <Toaster :toaster="toaster" />
</template>
