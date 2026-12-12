<!-- Three alignment items between two plain buttons, so Tab has somewhere to come from and go. -->
<script lang="ts">
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";
  import type { ToggleGroupRootProps } from "../types.js";

  let {
    disabledItems = [],
    ...props
  }: Omit<ToggleGroupRootProps, "children"> & { disabledItems?: string[] } = $props();
</script>

<button type="button">Before</button>
<ToggleGroupRoot aria-label="Text alignment" {...props}>
  {#each ["left", "center", "right"] as value (value)}
    <ToggleGroupItem {value} disabled={disabledItems.includes(value)}>{value}</ToggleGroupItem>
  {/each}
</ToggleGroupRoot>
<button type="button">After</button>
