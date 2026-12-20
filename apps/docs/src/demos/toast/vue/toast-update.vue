<script lang="ts">
import { createToaster, createToastFunction } from "@kimak/ui-vue";

const toaster = createToaster();
const toast = createToastFunction(toaster);

function upload() {
  const id = toast.loading("Uploading… 0%", { description: "report.pdf" });
  let progress = 0;
  const timer = setInterval(() => {
    progress += 25;
    if (progress < 100) {
      toast.update(id, { title: `Uploading… ${progress}%` });
      return;
    }
    clearInterval(timer);
    toast.update(id, { type: "success", title: "Upload complete" });
  }, 700);
}
</script>

<script setup lang="ts">
import { Button, Toaster } from "@kimak/ui-vue";
</script>

<template>
  <Button variant="outline" @click="upload">Upload file</Button>
  <Toaster :toaster="toaster" />
</template>
