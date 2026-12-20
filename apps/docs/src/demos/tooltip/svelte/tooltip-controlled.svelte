<script lang="ts">
  import { Button, buttonAttrs, Tooltip, TooltipContent, TooltipTrigger } from "@kimak/ui-svelte";

  let open = $state(false);
</script>

<Tooltip bind:open>
  <TooltipTrigger {...buttonAttrs({ variant: "outline" })}>Save</TooltipTrigger>
  <TooltipContent>Save the document</TooltipContent>
</Tooltip>
<Button variant="secondary" onclick={() => (open = true)}>Show tooltip</Button>
<p class="text-sm text-muted-foreground">The tooltip is {open ? "open" : "closed"}.</p>
