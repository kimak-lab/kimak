<script lang="ts">
  import { Field, FieldDescription, FieldError, FieldLabel } from "../../field/index.js";
  import { Label } from "../../label/index.js";
  import { RadioGroup, RadioGroupItem } from "../index.js";

  let {
    invalid = false,
    required = false,
    defaultValue = "",
    withMessages = true,
  }: {
    invalid?: boolean;
    required?: boolean;
    defaultValue?: string;
    withMessages?: boolean;
  } = $props();
</script>

<Field {invalid} {required}>
  <FieldLabel>Density</FieldLabel>
  <RadioGroup name="density" {defaultValue}>
    <RadioGroupItem value="default" id="d1" />
    <Label for="d1">Default</Label>
    <RadioGroupItem value="compact" id="d2" />
    <Label for="d2">Compact</Label>
  </RadioGroup>
  {#if withMessages}
    <FieldDescription>Applies to every table.</FieldDescription>
    <FieldError>Choose a density.</FieldError>
  {/if}
</Field>
