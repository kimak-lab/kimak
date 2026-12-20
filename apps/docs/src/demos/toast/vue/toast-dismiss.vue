<script lang="ts">
import { createToaster, createToastFunction } from "@kimak/ui-vue";

const toaster = createToaster();
const toast = createToastFunction(toaster);

function show() {
  toast({ id: "draft", title: "Draft saved", duration: Infinity });
  toast({ title: "Reminder set", duration: Infinity });
}
</script>

<script setup lang="ts">
import { Button, Toaster } from "@kimak/ui-vue";
</script>

<template>
  <Button variant="outline" @click="show">Show toasts</Button>
  <Button variant="outline" @click="toast.dismiss('draft')">Dismiss the draft toast</Button>
  <Button variant="outline" @click="toast.dismiss()">Dismiss all</Button>
  <Toaster :toaster="toaster" />
</template>
