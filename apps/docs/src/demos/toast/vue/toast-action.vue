<script lang="ts">
import { createToaster, createToastFunction } from "@kimak/ui-vue";

const toaster = createToaster();
const toast = createToastFunction(toaster);

function archive() {
  toast({
    title: "Message archived",
    action: { label: "Undo", onClick: () => toast("Message restored") },
  });
}
</script>

<script setup lang="ts">
import { Button, Toaster } from "@kimak/ui-vue";
</script>

<template>
  <Button variant="outline" @click="archive">Archive message</Button>
  <Toaster :toaster="toaster" />
</template>
