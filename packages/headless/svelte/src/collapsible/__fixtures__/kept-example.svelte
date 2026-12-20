<!-- A parent that hears every request and keeps its value: a function binding whose getter never
     changes. -->
<script lang="ts">
  import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "../index.js";

  let { onOpenChange }: { onOpenChange: (open: boolean) => void } = $props();
  const kept = false;
</script>

<CollapsibleRoot bind:open={() => kept, onOpenChange}>
  <CollapsibleTrigger>Details</CollapsibleTrigger>
  <CollapsibleContent>More about the details.</CollapsibleContent>
</CollapsibleRoot>
