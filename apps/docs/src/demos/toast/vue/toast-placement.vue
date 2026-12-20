<script lang="ts">
import { createToaster, createToastFunction } from "@kimak/ui-vue";

const toaster = createToaster({ placement: "top" });
const toast = createToastFunction(toaster);
</script>

<script setup lang="ts">
import { Button, Toaster } from "@kimak/ui-vue";
</script>

<template>
  <Button variant="outline" @click="toast.info('Placed at the top')">Show toast</Button>
  <Toaster :toaster="toaster" />
</template>
