<script lang="ts">
  import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "../index.js";
  import type { CollapsibleRootProps } from "../types.js";

  let { forceMount, ...props }: Omit<CollapsibleRootProps, "children"> & { forceMount?: boolean } =
    $props();
</script>

<CollapsibleRoot {...props}>
  <CollapsibleTrigger>Details</CollapsibleTrigger>
  <CollapsibleContent {forceMount}>
    <p>More about the details.</p>
  </CollapsibleContent>
</CollapsibleRoot>
