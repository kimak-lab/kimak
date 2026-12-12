<script setup lang="ts">
import { computed, ref } from "vue";
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@kimak/ui-vue";

const username = ref("");
const invalid = computed(() => !/^[a-z0-9_]*$/.test(username.value));
</script>

<template>
  <Field :invalid="invalid" class="max-w-sm">
    <FieldLabel>Username</FieldLabel>
    <Input v-model="username" autocomplete="username" />
    <FieldDescription>Lowercase letters, numbers, and underscores.</FieldDescription>
    <FieldError>Remove spaces, capitals, and symbols other than underscores.</FieldError>
  </Field>
</template>
