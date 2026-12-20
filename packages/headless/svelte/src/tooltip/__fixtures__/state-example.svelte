<script lang="ts">
  import { Tooltip } from "../index.js";
  import StateProbe from "./state-probe.svelte";
</script>

<Tooltip.Root openDelay={0}>
  <Tooltip.Trigger>Save</Tooltip.Trigger>
  <StateProbe />
</Tooltip.Root>
