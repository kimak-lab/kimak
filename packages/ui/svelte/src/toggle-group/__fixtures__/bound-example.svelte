<!-- `bind:value` through the sugar, on a variable that starts undefined. -->
<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "../index.js";

  let value = $state<string[] | undefined>(undefined);
</script>

<ToggleGroup aria-label="Text alignment" bind:value>
  <ToggleGroupItem value="left">left</ToggleGroupItem>
  <ToggleGroupItem value="right">right</ToggleGroupItem>
</ToggleGroup>
<output>{value === undefined ? "undefined" : value.join(",") || "none"}</output>
<button type="button" onclick={() => (value = ["right"])}>Align right</button>
