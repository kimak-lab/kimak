<script setup lang="ts">
import { Field, FieldLabel, Input } from "@kimak/ui-vue";
</script>

<template>
  <Field class="max-w-sm">
    <FieldLabel>Email</FieldLabel>
    <Input type="email" autocomplete="email" placeholder="name@example.com" />
  </Field>
  <Field class="max-w-sm">
    <FieldLabel>Password</FieldLabel>
    <Input type="password" autocomplete="current-password" />
  </Field>
  <Field class="max-w-sm">
    <FieldLabel>Picture</FieldLabel>
    <Input type="file" accept="image/*" />
  </Field>
</template>
