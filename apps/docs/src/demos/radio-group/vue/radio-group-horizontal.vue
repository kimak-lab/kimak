<script setup lang="ts">
import { Label, RadioGroup, RadioGroupItem } from "@kimak/ui-vue";
</script>

<template>
  <RadioGroup aria-label="Size" orientation="horizontal" default-value="md">
    <Label>
      <RadioGroupItem value="sm" />
      Small
    </Label>
    <Label>
      <RadioGroupItem value="md" />
      Medium
    </Label>
    <Label>
      <RadioGroupItem value="lg" />
      Large
    </Label>
  </RadioGroup>
</template>
