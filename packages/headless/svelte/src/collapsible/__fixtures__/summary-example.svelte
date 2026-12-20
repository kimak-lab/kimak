<script lang="ts">
  import { CollapsibleRoot, CollapsibleTrigger } from "../index.js";
  import Summary from "./summary.svelte";
</script>

<CollapsibleRoot>
  <CollapsibleTrigger>Details</CollapsibleTrigger>
  <Summary />
</CollapsibleRoot>
