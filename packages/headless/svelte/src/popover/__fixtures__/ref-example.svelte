<script lang="ts">
  import type { PopoverService } from "@kimak/core";
  import { PopoverRoot, PopoverTrigger } from "../index.js";
  import ServiceProbe from "./service-probe.svelte";

  let {
    showTrigger = true,
    triggerClass,
    onService,
    onTriggerRef,
  }: {
    showTrigger?: boolean;
    triggerClass?: string;
    onService: (service: PopoverService) => void;
    onTriggerRef?: (node: HTMLElement | null) => void;
  } = $props();
</script>

<PopoverRoot>
  <ServiceProbe {onService} />
  {#if showTrigger}
    <PopoverTrigger class={triggerClass} ref={onTriggerRef}>Settings</PopoverTrigger>
  {/if}
</PopoverRoot>
