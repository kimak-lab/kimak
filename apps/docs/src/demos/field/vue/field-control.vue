<script setup lang="ts">
import { Field, FieldControl, FieldDescription, FieldLabel, inputAttrs } from "@kimak/ui-vue";
</script>

<template>
  <Field class="max-w-sm">
    <FieldLabel>Country</FieldLabel>
    <FieldControl as="select" name="country" v-bind="inputAttrs()">
      <option value="id">Indonesia</option>
      <option value="jp">Japan</option>
      <option value="nl">Netherlands</option>
    </FieldControl>
    <FieldDescription>Used to calculate shipping.</FieldDescription>
  </Field>
</template>
