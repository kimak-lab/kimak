<script lang="ts">
  import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../../field/index.js";
  import type { FieldRootProps } from "../../field/types.js";
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";
  import type { RadioGroupRootProps } from "../types.js";

  let {
    group = {},
    ...fieldProps
  }: Omit<FieldRootProps, "children"> & { group?: Omit<RadioGroupRootProps, "children"> } =
    $props();
</script>

<form aria-label="Plan form">
  <FieldRoot {...fieldProps}>
    <FieldLabel>Plan</FieldLabel>
    <RadioGroupRoot name="plan" {...group}>
      <RadioGroupItem value="free" id="plan-free" />
      <label for="plan-free">Free plan</label>
      <RadioGroupItem value="pro" id="plan-pro" />
      <label for="plan-pro">Pro plan</label>
    </RadioGroupRoot>
    <FieldDescription>You can change it later.</FieldDescription>
    <FieldError>Choose a plan.</FieldError>
  </FieldRoot>
</form>
