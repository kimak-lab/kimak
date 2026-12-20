<!-- Items that remove themselves on Delete, to drop the focused item from the DOM. -->
<script lang="ts">
  import type { RadioGroupService } from "@kimak/core";
  import { RadioGroupItem, RadioGroupRoot } from "../index.js";
  import ServiceProbe from "./service-probe.svelte";

  let { onService = () => {} }: { onService?: (service: RadioGroupService) => void } = $props();

  let items = $state(["free", "pro"]);
</script>

<RadioGroupRoot aria-label="Plan">
  <ServiceProbe {onService} />
  {#each items as value (value)}
    <RadioGroupItem
      {value}
      aria-label={value}
      onkeydown={(event) => {
        if (event.key === "Delete") items = items.filter((entry) => entry !== value);
      }}
    />
  {/each}
</RadioGroupRoot>
