<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kimak/ui-vue";

const country = ref("");
const touched = ref(false);
const invalid = computed(() => touched.value && country.value === "");

function handleOpenChange(open: boolean) {
  if (!open) touched.value = true;
}
</script>

<template>
  <Field :invalid="invalid" required class="w-64">
    <FieldLabel>Country</FieldLabel>
    <Select v-model:value="country" @update:open="handleOpenChange">
      <SelectTrigger>
        <SelectValue placeholder="Select a country" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="id">Indonesia</SelectItem>
        <SelectItem value="jp">Japan</SelectItem>
        <SelectItem value="nl">Netherlands</SelectItem>
      </SelectContent>
    </Select>
    <FieldDescription>Used to calculate shipping.</FieldDescription>
    <FieldError>Choose the country you ship to.</FieldError>
  </Field>
</template>
