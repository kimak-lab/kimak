<script lang="ts">
  import {
    buttonAttrs,
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
    Label,
    Switch,
  } from "@kimak/ui-svelte";

  let locked = $state(true);
</script>

<Collapsible disabled={locked} defaultOpen class="w-full max-w-sm">
  <CollapsibleTrigger {...buttonAttrs({ variant: "outline", size: "sm" })}>
    Billing details
  </CollapsibleTrigger>
  <CollapsibleContent>
    <p class="pt-2 text-sm text-muted-foreground">Invoices are sent to billing@example.com.</p>
  </CollapsibleContent>
</Collapsible>
<Label>
  <Switch bind:checked={locked} />
  Locked
</Label>
