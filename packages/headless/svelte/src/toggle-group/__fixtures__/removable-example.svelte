<!-- Items that remove themselves on Delete, to drop the focused item from the DOM. -->
<script lang="ts">
  import type { ToggleGroupService } from "@kimak/core";
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";
  import ServiceProbe from "./service-probe.svelte";

  let { onService = () => {} }: { onService?: (service: ToggleGroupService) => void } = $props();

  let items = $state(["left", "center"]);
</script>

<ToggleGroupRoot aria-label="Text alignment">
  <ServiceProbe {onService} />
  {#each items as value (value)}
    <ToggleGroupItem
      {value}
      onkeydown={(event) => {
        if (event.key === "Delete") items = items.filter((entry) => entry !== value);
      }}
    >
      {value}
    </ToggleGroupItem>
  {/each}
</ToggleGroupRoot>
