<script lang="ts">
  import { FieldControl, FieldDescription, FieldError, FieldLabel, FieldRoot } from "../index.js";
  import type { FieldErrorProps, FieldRootProps } from "../types.js";

  let {
    withLabel = true,
    withDescription = true,
    errorProps = {},
    ...rootProps
  }: Omit<FieldRootProps, "children"> & {
    withLabel?: boolean;
    withDescription?: boolean;
    errorProps?: FieldErrorProps;
  } = $props();
</script>

<FieldRoot {...rootProps}>
  {#if withLabel}
    <FieldLabel>Email</FieldLabel>
  {/if}
  <FieldControl type="email" />
  {#if withDescription}
    <FieldDescription>We never share it.</FieldDescription>
  {/if}
  <FieldError {...errorProps}>Enter a valid email.</FieldError>
</FieldRoot>
