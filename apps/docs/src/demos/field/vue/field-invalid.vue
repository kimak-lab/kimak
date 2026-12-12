<script setup lang="ts">
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@kimak/ui-vue";
</script>

<template>
  <Field invalid class="max-w-sm">
    <FieldLabel>Email</FieldLabel>
    <Input type="email" autocomplete="email" value="ada.example.com" />
    <FieldDescription>We send your receipts to this address.</FieldDescription>
    <FieldError>Enter an email address like name@example.com.</FieldError>
  </Field>
</template>
