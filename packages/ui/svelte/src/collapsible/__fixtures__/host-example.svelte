<script lang="ts">
  import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../index.js";

  let {
    rootRef,
    triggerRef,
    contentRef,
  }: {
    rootRef: (node: HTMLElement | null) => void;
    triggerRef: (node: HTMLElement | null) => void;
    contentRef: (node: HTMLElement | null) => void;
  } = $props();
</script>

<Collapsible defaultOpen ref={rootRef} class="collapsible" data-testid="root">
  <CollapsibleTrigger ref={triggerRef} class="trigger">Details</CollapsibleTrigger>
  <CollapsibleContent ref={contentRef} class="content">The details.</CollapsibleContent>
</Collapsible>
