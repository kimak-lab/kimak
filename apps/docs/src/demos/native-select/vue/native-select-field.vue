<script setup lang="ts">
import { ref } from "vue";
import { Field, FieldDescription, FieldError, FieldLabel, NativeSelect } from "@kimak/ui-vue";

const country = ref("ID");
</script>

<template>
  <Field :invalid="country === ''" required class="max-w-sm">
    <FieldLabel>Country</FieldLabel>
    <NativeSelect v-model="country" autocomplete="country">
      <option value="">Select a country</option>
      <option value="ID">Indonesia</option>
      <option value="JP">Japan</option>
      <option value="NL">Netherlands</option>
    </NativeSelect>
    <FieldDescription>Used to calculate shipping.</FieldDescription>
    <FieldError>Choose the country you ship to.</FieldError>
  </Field>
</template>
