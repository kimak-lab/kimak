<!-- `bind:open` on a variable that starts undefined, so the collapsible starts from its own default. -->
<script lang="ts">
  import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "../index.js";

  let open = $state<boolean | undefined>(undefined);
</script>

<CollapsibleRoot bind:open>
  <CollapsibleTrigger>Details</CollapsibleTrigger>
  <CollapsibleContent>More about the details.</CollapsibleContent>
</CollapsibleRoot>
<output>{open === undefined ? "undefined" : open ? "open" : "closed"}</output>
