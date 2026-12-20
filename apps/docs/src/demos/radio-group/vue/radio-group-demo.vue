<script setup lang="ts">
import { Label, RadioGroup, RadioGroupItem } from "@kimak/ui-vue";
</script>

<template>
  <RadioGroup aria-label="Density" default-value="comfortable">
    <Label>
      <RadioGroupItem value="default" />
      Default
    </Label>
    <Label>
      <RadioGroupItem value="comfortable" />
      Comfortable
    </Label>
    <Label>
      <RadioGroupItem value="compact" />
      Compact
    </Label>
  </RadioGroup>
</template>
