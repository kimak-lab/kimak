<script setup lang="ts">
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Label,
  RadioGroup,
  RadioGroupItem,
} from "@kimak/ui-vue";
</script>

<template>
  <Field invalid required class="max-w-sm">
    <FieldLabel>Delivery speed</FieldLabel>
    <RadioGroup name="delivery">
      <Label>
        <RadioGroupItem value="standard" />
        Standard
      </Label>
      <Label>
        <RadioGroupItem value="express" />
        Express
      </Label>
    </RadioGroup>
    <FieldDescription>Express orders ship the same day.</FieldDescription>
    <FieldError>Choose a delivery speed to continue.</FieldError>
  </Field>
</template>
