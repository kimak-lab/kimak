<script setup lang="ts">
import { computed, ref } from "vue";
import { Alert, AlertTitle, Button } from "@kimak/ui-vue";

const savedAt = ref<string>();
const message = computed(() =>
  savedAt.value ? `Draft saved at ${savedAt.value}.` : "Your draft is not saved yet.",
);
const save = () => {
  savedAt.value = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};
</script>

<template>
  <Button variant="outline" @click="save">Save draft</Button>
  <Alert role="status">
    <AlertTitle>{{ message }}</AlertTitle>
  </Alert>
</template>
