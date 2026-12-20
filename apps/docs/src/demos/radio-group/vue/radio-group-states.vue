<script setup lang="ts">
import { useId } from "vue";
import { Label, RadioGroup, RadioGroupItem } from "@kimak/ui-vue";

const id = useId();
</script>

<template>
  <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
    <div class="grid gap-3">
      <Label :id="`${id}-disabled`">Disabled group</Label>
      <RadioGroup :aria-labelledby="`${id}-disabled`" default-value="card" disabled>
        <Label>
          <RadioGroupItem value="card" />
          Card
        </Label>
        <Label>
          <RadioGroupItem value="paypal" />
          PayPal
        </Label>
      </RadioGroup>
    </div>
    <div class="grid gap-3">
      <Label :id="`${id}-item`">Disabled item</Label>
      <RadioGroup :aria-labelledby="`${id}-item`" default-value="standard">
        <Label>
          <RadioGroupItem value="standard" />
          Standard
        </Label>
        <Label>
          <RadioGroupItem value="express" />
          Express
        </Label>
        <Label>
          <RadioGroupItem value="same-day" disabled />
          Same day
        </Label>
      </RadioGroup>
    </div>
    <div class="grid gap-3">
      <Label :id="`${id}-readonly`">Read-only</Label>
      <RadioGroup :aria-labelledby="`${id}-readonly`" default-value="pro" read-only>
        <Label>
          <RadioGroupItem value="free" />
          Free
        </Label>
        <Label>
          <RadioGroupItem value="pro" />
          Pro
        </Label>
      </RadioGroup>
    </div>
  </div>
</template>
