<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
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

const fruit = ref("apple");
</script>

<template>
  <Select v-model:value="fruit" :items="fruits">
    <SelectTrigger aria-label="Fruit" class="w-48">
      <SelectValue placeholder="Pick a fruit" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem v-for="item in fruits" :key="item.value" :value="item.value">
        {{ item.label }}
      </SelectItem>
    </SelectContent>
  </Select>
  <Button variant="outline" @press="fruit = 'blueberry'">Set to Blueberry</Button>
  <Button variant="ghost" @press="fruit = ''">Clear</Button>
  <p class="text-sm text-muted-foreground">Value: {{ JSON.stringify(fruit) }}</p>
</template>
