<script lang="ts">
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";
  import Summary from "./summary.svelte";
</script>

<ToggleGroupRoot aria-label="Text alignment" multiple>
  <ToggleGroupItem value="left">left</ToggleGroupItem>
  <ToggleGroupItem value="right">right</ToggleGroupItem>
  <Summary />
</ToggleGroupRoot>
