<script lang="ts">
import { createToaster, createToastFunction } from "@kimak/ui-vue";

const toaster = createToaster();
const toast = createToastFunction(toaster);

function show() {
  toast({
    title: "Ada Lovelace",
    description: "Sent you a message",
    meta: { initials: "AL" },
  });
}
</script>

<script setup lang="ts">
import {
  Button,
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastTitle,
  Toaster,
} from "@kimak/ui-vue";
</script>

<template>
  <Button variant="outline" @click="show">New message</Button>
  <Toaster :toaster="toaster">
    <template #default="{ toast: item }">
      <ToastRoot>
        <div class="flex items-center gap-3">
          <span
            aria-hidden="true"
            class="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium"
          >
            {{ item.meta?.initials }}
          </span>
          <div>
            <ToastTitle />
            <ToastDescription />
          </div>
        </div>
        <ToastClose />
      </ToastRoot>
    </template>
  </Toaster>
</template>
