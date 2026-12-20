<script lang="ts">
  import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "../index.js";
</script>

<CollapsibleRoot defaultOpen as="section" data-testid="root">
  <CollapsibleTrigger as="a" data-testid="trigger">Details</CollapsibleTrigger>
  <CollapsibleContent as="aside" data-testid="content">Panel</CollapsibleContent>
</CollapsibleRoot>
