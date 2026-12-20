<!-- A read-only group with a label that points at its first item. -->
<script lang="ts">
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";
  import type { RadioGroupRootProps } from "../types.js";

  let props: Omit<RadioGroupRootProps, "children"> = $props();
</script>

<label for="free-radio">Free plan</label>
<RadioGroupRoot aria-label="Plan" readOnly defaultValue="pro" {...props}>
  <RadioGroupItem value="free" id="free-radio" />
  <RadioGroupItem value="pro" aria-label="Pro" />
</RadioGroupRoot>
