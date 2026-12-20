<script lang="ts">
  import type { HoverCardService } from "@kimak/core";
  import { HoverCard } from "../index.js";
  import ServiceProbe from "./service-probe.svelte";

  let {
    showTrigger = true,
    triggerClass,
    onService,
    onTriggerRef,
  }: {
    showTrigger?: boolean;
    triggerClass?: string;
    onService: (service: HoverCardService) => void;
    onTriggerRef?: (node: HTMLElement | null) => void;
  } = $props();
</script>

<HoverCard.Root>
  <ServiceProbe {onService} />
  {#if showTrigger}
    <HoverCard.Trigger href="#profile" class={triggerClass} ref={onTriggerRef}>
      Profile
    </HoverCard.Trigger>
  {/if}
</HoverCard.Root>
