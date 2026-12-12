<script lang="ts">
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";

  let value = $state(["center"]);
</script>

<ToggleGroupRoot aria-label="Text alignment" bind:value>
  {#each ["left", "center", "right"] as item (item)}
    <ToggleGroupItem value={item}>{item}</ToggleGroupItem>
  {/each}
</ToggleGroupRoot>
<output>{value.join(",")}</output>
<button type="button" onclick={() => (value = ["left"])}>Align left from outside</button>
