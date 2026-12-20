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

const countries = [
  { value: "id", label: "Indonesia" },
  { value: "jp", label: "Japan" },
  { value: "nl", label: "Netherlands" },
];
</script>

<template>
  <Field class="w-48">
    <FieldLabel>With items</FieldLabel>
    <Select default-value="nl" :items="countries">
      <SelectTrigger>
        <SelectValue placeholder="Pick a country" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="country in countries" :key="country.value" :value="country.value">
          {{ country.label }}
        </SelectItem>
      </SelectContent>
    </Select>
  </Field>
  <Field class="w-48">
    <FieldLabel>Without items</FieldLabel>
    <Select default-value="nl">
      <SelectTrigger>
        <SelectValue placeholder="Pick a country" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="country in countries" :key="country.value" :value="country.value">
          {{ country.label }}
        </SelectItem>
      </SelectContent>
    </Select>
  </Field>
</template>
