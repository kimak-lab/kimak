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

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
];
</script>

<template>
  <Field class="w-48">
    <FieldLabel>Disabled</FieldLabel>
    <Select disabled default-value="apple" :items="fruits">
      <SelectTrigger>
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="fruit in fruits" :key="fruit.value" :value="fruit.value">
          {{ fruit.label }}
        </SelectItem>
      </SelectContent>
    </Select>
  </Field>
  <Field class="w-48">
    <FieldLabel>Read-only</FieldLabel>
    <Select read-only default-value="banana" :items="fruits">
      <SelectTrigger>
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="fruit in fruits" :key="fruit.value" :value="fruit.value">
          {{ fruit.label }}
        </SelectItem>
      </SelectContent>
    </Select>
  </Field>
  <Field class="w-48">
    <FieldLabel>Disabled option</FieldLabel>
    <Select>
      <SelectTrigger>
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana" disabled>Banana (sold out)</SelectItem>
        <SelectItem value="blueberry">Blueberry</SelectItem>
      </SelectContent>
    </Select>
  </Field>
</template>
