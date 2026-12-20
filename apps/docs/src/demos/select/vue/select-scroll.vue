<script setup lang="ts">
import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kimak/ui-vue";

const years = Array.from({ length: 80 }, (_, index) => String(2025 - index));
</script>

<template>
  <Field class="w-40">
    <FieldLabel>Year of birth</FieldLabel>
    <Select default-value="1990">
      <SelectTrigger>
        <SelectValue placeholder="Select a year" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="year in years" :key="year" :value="year">{{ year }}</SelectItem>
      </SelectContent>
    </Select>
  </Field>
</template>
