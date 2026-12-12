<script lang="ts">
  import type { DialogService } from "@kimak/core";
  import { Dialog } from "../index.js";
  import ServiceProbe from "./service-probe.svelte";

  let {
    showTrigger = true,
    triggerClass,
    onService,
    onTriggerRef,
  }: {
    showTrigger?: boolean;
    triggerClass?: string;
    onService: (service: DialogService) => void;
    onTriggerRef?: (node: HTMLElement | null) => void;
  } = $props();
</script>

<Dialog.Root>
  <ServiceProbe {onService} />
  {#if showTrigger}
    <Dialog.Trigger class={triggerClass} ref={onTriggerRef}>Edit profile</Dialog.Trigger>
  {/if}
</Dialog.Root>
