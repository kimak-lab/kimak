<script lang="ts">
  import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "../index.js";

  let open = $state(false);
</script>

<output>{open ? "open" : "closed"}</output>
<button type="button" onclick={() => (open = true)}>External</button>
<CollapsibleRoot bind:open>
  <CollapsibleTrigger>Details</CollapsibleTrigger>
  <CollapsibleContent>More about the details.</CollapsibleContent>
</CollapsibleRoot>
