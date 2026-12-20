<script lang="ts">
  import { Collapsible, CollapsibleTrigger } from "../index.js";
  import Summary from "./summary.svelte";
</script>

<Collapsible>
  <CollapsibleTrigger>Details</CollapsibleTrigger>
  <Summary />
</Collapsible>
