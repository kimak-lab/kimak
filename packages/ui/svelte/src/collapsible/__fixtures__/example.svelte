<script lang="ts">
  import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
    type CollapsibleProps,
  } from "../index.js";

  let props: Omit<CollapsibleProps, "children"> = $props();
</script>

<Collapsible {...props}>
  <CollapsibleTrigger>Details</CollapsibleTrigger>
  <CollapsibleContent>The details.</CollapsibleContent>
</Collapsible>
