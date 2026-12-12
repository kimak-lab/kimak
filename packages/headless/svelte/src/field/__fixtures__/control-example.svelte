<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../index.js";
  import type { FieldRootProps } from "../types.js";
  import FakeControl from "./fake-control.svelte";

  let {
    label = "Accept terms",
    withMessages = true,
    control = {},
    ...rootProps
  }: Omit<FieldRootProps, "children"> & {
    label?: string;
    withMessages?: boolean;
    control?: ComponentProps<typeof FakeControl>;
  } = $props();
</script>

<FieldRoot {...rootProps}>
  <FieldLabel>{label}</FieldLabel>
  <FakeControl {...control} />
  {#if withMessages}
    <FieldDescription>You can withdraw at any time.</FieldDescription>
    <FieldError>You must accept the terms.</FieldError>
  {/if}
</FieldRoot>
