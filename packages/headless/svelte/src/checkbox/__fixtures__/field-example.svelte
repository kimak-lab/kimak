<script lang="ts">
  import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../../field/index.js";
  import type { FieldRootProps } from "../../field/types.js";
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";
  import type { CheckboxRootProps } from "../types.js";

  let {
    checkbox = {},
    ...fieldProps
  }: Omit<FieldRootProps, "children"> & { checkbox?: Omit<CheckboxRootProps, "children"> } =
    $props();
</script>

<form aria-label="Signup">
  <FieldRoot {...fieldProps}>
    <CheckboxRoot name="terms" {...checkbox}>
      <CheckboxIndicator />
    </CheckboxRoot>
    <FieldLabel>Accept terms</FieldLabel>
    <FieldDescription>You can withdraw at any time.</FieldDescription>
    <FieldError>You must accept the terms.</FieldError>
  </FieldRoot>
</form>
