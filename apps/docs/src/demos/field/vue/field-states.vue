<script setup lang="ts">
import { Field, FieldDescription, FieldLabel, Input } from "@kimak/ui-vue";
</script>

<template>
  <Field disabled class="max-w-sm">
    <FieldLabel>Username</FieldLabel>
    <Input value="ada" />
    <FieldDescription>Contact support to change your username.</FieldDescription>
  </Field>
  <Field readonly class="max-w-sm">
    <FieldLabel>Account ID</FieldLabel>
    <Input value="acc_29f8k1" />
    <FieldDescription>Quote it when you contact support.</FieldDescription>
  </Field>
  <Field required class="max-w-sm">
    <FieldLabel>Full name</FieldLabel>
    <Input autocomplete="name" />
  </Field>
</template>
