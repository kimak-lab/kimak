<script lang="ts">
  import type { Toaster as ToasterStore } from "@kimak/core";
  import { ToastClose } from "../index.js";
  import { provideToastRegion } from "../context.js";
  import { useToasterSnapshot } from "../use-toaster-snapshot.svelte.js";
  import UseToastProbe from "./use-toast-probe.svelte";

  let { toaster, part }: { toaster: ToasterStore; part: "close" | "use-toast" } = $props();

  // A region without a toast: what a part sees when it is placed next to the items by mistake.
  provideToastRegion({
    getToaster: () => toaster,
    getSnapshot: useToasterSnapshot(() => toaster),
  });
</script>

{#if part === "close"}
  <ToastClose />
{:else}
  <UseToastProbe />
{/if}
