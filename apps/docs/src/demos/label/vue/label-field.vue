<script setup lang="ts">
import { Field, FieldDescription, FieldLabel, Input } from "@kimak/ui-vue";
</script>

<template>
  <Field class="max-w-sm">
    <FieldLabel>Display name</FieldLabel>
    <Input autocomplete="nickname" />
    <FieldDescription>Shown next to your comments.</FieldDescription>
  </Field>
</template>
