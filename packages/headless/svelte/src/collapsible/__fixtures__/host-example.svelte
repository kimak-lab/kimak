<script lang="ts">
  import type { PartRef } from "../../types.js";
  import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "../index.js";

  let {
    rootRef,
    triggerRef,
    contentRef,
    onclick,
  }: {
    rootRef: PartRef<HTMLDivElement>;
    triggerRef: PartRef<HTMLButtonElement>;
    contentRef: PartRef<HTMLDivElement>;
    onclick?: () => void;
  } = $props();
  let count = $state(0);
</script>

<CollapsibleRoot defaultOpen ref={rootRef} class="root" data-testid="root">
  <CollapsibleTrigger ref={triggerRef} class="trigger" data-testid="trigger" {onclick}>
    Details
  </CollapsibleTrigger>
  <CollapsibleContent ref={contentRef} class="content" data-testid="content">
    <button type="button" onclick={() => (count += 1)}>Count {count}</button>
  </CollapsibleContent>
</CollapsibleRoot>
