<script lang="ts">
  import type { TooltipService } from "@kimak/core";
  import { Tooltip } from "../index.js";
  import ServiceProbe from "./service-probe.svelte";

  let {
    showTrigger = true,
    triggerClass,
    onService,
    onTriggerRef,
  }: {
    showTrigger?: boolean;
    triggerClass?: string;
    onService: (service: TooltipService) => void;
    onTriggerRef?: (node: HTMLElement | null) => void;
  } = $props();
</script>

<Tooltip.Root>
  <ServiceProbe {onService} />
  {#if showTrigger}
    <Tooltip.Trigger class={triggerClass} ref={onTriggerRef}>Save</Tooltip.Trigger>
  {/if}
</Tooltip.Root>
