<script lang="ts">
  import {
    Button,
    buttonAttrs,
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
  } from "@kimak/ui-svelte";

  let open = $state(false);
</script>

<Collapsible bind:open class="w-full max-w-sm">
  <CollapsibleTrigger {...buttonAttrs({ variant: "outline", size: "sm" })}>
    {open ? "Hide details" : "Show details"}
  </CollapsibleTrigger>
  <CollapsibleContent>
    <p class="pt-2 text-sm text-muted-foreground">
      Your plan renews on the first day of each month.
    </p>
  </CollapsibleContent>
</Collapsible>
<Button variant="ghost" size="sm" onclick={() => (open = false)}>Close from outside</Button>
<p class="text-sm text-muted-foreground">The details are {open ? "open" : "closed"}.</p>
