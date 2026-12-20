<script lang="ts">
import { createToaster, createToastFunction } from "@kimak/ui-vue";

const toaster = createToaster();
const toast = createToastFunction(toaster);
</script>

<script setup lang="ts">
import { Button, Toaster } from "@kimak/ui-vue";
</script>

<template>
  <Button variant="outline" @click="toast({ title: 'Gone in 2 seconds', duration: 2000 })">
    Short
  </Button>
  <Button variant="outline" @click="toast({ title: 'Stays for 10 seconds', duration: 10000 })">
    Long
  </Button>
  <Button
    variant="outline"
    @click="toast({ title: 'Stays until you close it', duration: Infinity })"
  >
    Until dismissed
  </Button>
  <Toaster :toaster="toaster" />
</template>
