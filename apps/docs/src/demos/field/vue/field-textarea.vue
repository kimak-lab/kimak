<script setup lang="ts">
import { Field, FieldDescription, FieldLabel, Textarea } from "@kimak/ui-vue";
</script>

<template>
  <Field class="max-w-sm">
    <FieldLabel>Bio</FieldLabel>
    <Textarea placeholder="Tell us a little about yourself" />
    <FieldDescription>Shown on your public profile.</FieldDescription>
  </Field>
</template>
