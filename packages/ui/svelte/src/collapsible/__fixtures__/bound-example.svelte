<!-- `bind:open` on a variable that starts undefined, through the sugar root. -->
<script lang="ts">
  import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../index.js";

  let open = $state<boolean | undefined>(undefined);
</script>

<Collapsible bind:open>
  <CollapsibleTrigger>Details</CollapsibleTrigger>
  <CollapsibleContent>The details.</CollapsibleContent>
</Collapsible>
<output>{open === undefined ? "undefined" : open ? "open" : "closed"}</output>
<button type="button" onclick={() => (open = true)}>Open from outside</button>
