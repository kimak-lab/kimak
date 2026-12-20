<script setup lang="ts">
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kimak/ui-vue";
</script>

<template>
  <Select>
    <SelectTrigger size="sm" aria-label="Small" class="w-40">
      <SelectValue placeholder="Small" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="apple">Apple</SelectItem>
      <SelectItem value="banana">Banana</SelectItem>
    </SelectContent>
  </Select>
  <Select>
    <SelectTrigger aria-label="Medium" class="w-40">
      <SelectValue placeholder="Medium" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="apple">Apple</SelectItem>
      <SelectItem value="banana">Banana</SelectItem>
    </SelectContent>
  </Select>
</template>
