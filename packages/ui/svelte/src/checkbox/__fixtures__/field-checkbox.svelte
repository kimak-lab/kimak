<script lang="ts">
  import { Field, FieldDescription, FieldError, FieldLabel } from "../../field/index.js";
  import { Checkbox } from "../index.js";

  let {
    invalid = false,
    required = false,
    defaultChecked = false,
    withMessages = true,
  }: {
    invalid?: boolean;
    required?: boolean;
    defaultChecked?: boolean;
    withMessages?: boolean;
  } = $props();
</script>

<Field orientation="horizontal" {invalid} {required}>
  <Checkbox name="terms" {defaultChecked} />
  <FieldLabel>Accept terms</FieldLabel>
  {#if withMessages}
    <FieldDescription>You can withdraw at any time.</FieldDescription>
    <FieldError>You must accept the terms.</FieldError>
  {/if}
</Field>
