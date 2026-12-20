<script lang="ts">
import { createToaster, createToastFunction } from "@kimak/ui-vue";

const toaster = createToaster();
const toast = createToastFunction(toaster);
</script>

<script setup lang="ts">
import { Button, Toaster } from "@kimak/ui-vue";
</script>

<template>
  <Button variant="outline" @click="toast('Event created')">Default</Button>
  <Button variant="outline" @click="toast.success('Changes saved')">Success</Button>
  <Button variant="outline" @click="toast.error('Could not save the changes')">Error</Button>
  <Button variant="outline" @click="toast.warning('Storage is almost full')">Warning</Button>
  <Button variant="outline" @click="toast.info('A new version is available')">Info</Button>
  <Button variant="outline" @click="toast.loading('Syncing…', { duration: 4000 })">Loading</Button>
  <Toaster :toaster="toaster" />
</template>
