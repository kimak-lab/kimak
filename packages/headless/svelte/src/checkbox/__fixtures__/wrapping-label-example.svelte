<script lang="ts">
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";
  import type { CheckboxRootProps } from "../types.js";

  let {
    withIndicator = true,
    ...props
  }: Omit<CheckboxRootProps, "children"> & { withIndicator?: boolean } = $props();
</script>

<label>
  <CheckboxRoot {...props}>
    {#if withIndicator}
      <CheckboxIndicator />
    {/if}
  </CheckboxRoot>
  Accept terms
</label>
