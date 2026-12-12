<!-- `bind:value` on a variable that starts undefined, so the group starts from its own default. -->
<script lang="ts">
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";

  let value = $state<string[] | undefined>(undefined);
</script>

<ToggleGroupRoot aria-label="Text alignment" multiple bind:value>
  {#each ["left", "center", "right"] as item (item)}
    <ToggleGroupItem value={item}>{item}</ToggleGroupItem>
  {/each}
</ToggleGroupRoot>
<output>{value === undefined ? "undefined" : value.join(",")}</output>
