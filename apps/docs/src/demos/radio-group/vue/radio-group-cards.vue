<script setup lang="ts">
import { Label, RadioGroup, RadioGroupItem } from "@kimak/ui-vue";

const plans = [
  { value: "starter", title: "Starter", description: "For side projects. $9 a month." },
  { value: "pro", title: "Pro", description: "For small teams. $29 a month." },
  { value: "scale", title: "Scale", description: "For larger teams. $99 a month." },
];
</script>

<template>
  <RadioGroup aria-label="Plan" name="plan" default-value="pro" class="w-full max-w-sm">
    <Label
      v-for="plan in plans"
      :key="plan.value"
      class="items-start gap-3 rounded-lg border border-border p-4 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent"
    >
      <RadioGroupItem :value="plan.value" />
      <div class="grid gap-1">
        <span>{{ plan.title }}</span>
        <span class="font-normal leading-snug text-muted-foreground">{{ plan.description }}</span>
      </div>
    </Label>
  </RadioGroup>
</template>
