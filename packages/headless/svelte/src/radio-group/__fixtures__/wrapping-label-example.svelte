<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";
  import type { RadioGroupRootProps } from "../types.js";

  let props: Omit<RadioGroupRootProps, "children"> = $props();
</script>

<RadioGroupRoot aria-label="Plan" name="plan" {...props}>
  <label>
    <RadioGroupItem value="free" />
    Free plan
  </label>
  <label>
    <RadioGroupItem value="pro" />
    Pro plan
  </label>
</RadioGroupRoot>
