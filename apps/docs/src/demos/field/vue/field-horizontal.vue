<script setup lang="ts">
import { Checkbox, Field, FieldContent, FieldDescription, FieldLabel } from "@kimak/ui-vue";
</script>

<template>
  <Field orientation="horizontal" class="max-w-sm">
    <Checkbox name="updates" />
    <FieldContent>
      <FieldLabel>Email me about product updates</FieldLabel>
      <FieldDescription>One email a month. Unsubscribe at any time.</FieldDescription>
    </FieldContent>
  </Field>
</template>
