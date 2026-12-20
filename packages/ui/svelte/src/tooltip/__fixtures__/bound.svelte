<script lang="ts">
  import { Tooltip, TooltipContent, TooltipTrigger } from "../index.js";

  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<button type="button" onclick={() => (open = true)}>Open from outside</button>
<Tooltip bind:open openDelay={0}>
  <TooltipTrigger>Save</TooltipTrigger>
  <TooltipContent data-testid="content">Save the document</TooltipContent>
</Tooltip>
