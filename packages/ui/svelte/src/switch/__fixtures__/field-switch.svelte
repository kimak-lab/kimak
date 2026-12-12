<script lang="ts">
  import type { SwitchSize } from "@kimak/spec";
  import { Field, FieldDescription, FieldError, FieldLabel } from "../../field/index.js";
  import { Switch } from "../index.js";

  let {
    invalid = false,
    required = false,
    defaultChecked = false,
    size,
    withMessages = true,
  }: {
    invalid?: boolean;
    required?: boolean;
    defaultChecked?: boolean;
    size?: SwitchSize;
    withMessages?: boolean;
  } = $props();
</script>

<Field orientation="horizontal" {invalid} {required}>
  <Switch name="wifi" {size} {defaultChecked} />
  <FieldLabel>Wi-Fi</FieldLabel>
  {#if withMessages}
    <FieldDescription>Connect to known networks.</FieldDescription>
    <FieldError>Wi-Fi must stay on.</FieldError>
  {/if}
</Field>
