<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";
  import type { RadioGroupRootProps } from "../types.js";

  let props: Omit<RadioGroupRootProps, "children"> = $props();
</script>

<RadioGroupRoot aria-label="Plan" {...props}>
  <RadioGroupItem value="free" id="r-free" />
  <label for="r-free">Free plan</label>
</RadioGroupRoot>
