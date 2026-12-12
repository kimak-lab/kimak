<script lang="ts">
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";
  import type { CheckboxIndicatorProps, CheckboxRootProps } from "../types.js";

  let {
    indicatorProps = {},
    ...rootProps
  }: Omit<CheckboxRootProps, "children"> & { indicatorProps?: CheckboxIndicatorProps } = $props();
</script>

<CheckboxRoot aria-label="Accept terms" {...rootProps}>
  <CheckboxIndicator {...indicatorProps} />
</CheckboxRoot>
