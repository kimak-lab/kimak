<script setup lang="ts">
import { computed, ref } from "vue";
import { Field, FieldError, FieldLabel, Input } from "@kimak/ui-vue";

const EMAIL = /^\S+@\S+\.\S+$/;

const email = ref("");
const touched = ref(false);
const invalid = computed(() => touched.value && !EMAIL.test(email.value));
</script>

<template>
  <Field :invalid="invalid" required class="max-w-sm">
    <FieldLabel>Email</FieldLabel>
    <Input v-model="email" type="email" autocomplete="email" @blur="touched = true" />
    <FieldError>Enter an email address like name@example.com.</FieldError>
  </Field>
</template>
