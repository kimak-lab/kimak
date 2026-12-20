<script setup lang="ts">
import { Field, FieldDescription, FieldLabel, Slider } from "@kimak/ui-vue";
</script>

<template>
  <Field class="max-w-sm">
    <FieldLabel>Volume</FieldLabel>
    <Slider name="volume" :default-value="[50]" />
    <FieldDescription>Applies to every room.</FieldDescription>
  </Field>
</template>
