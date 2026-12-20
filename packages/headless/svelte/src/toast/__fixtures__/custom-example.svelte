<script lang="ts">
  import type { Toaster as ToasterStore } from "@kimak/core";
  import {
    ToastAction,
    ToastClose,
    ToastDescription,
    ToastRoot,
    ToastTitle,
    Toaster,
  } from "../index.js";
  import ClearAll from "./clear-all.svelte";
  import Progress from "./progress.svelte";

  /** The content each test puts in the `children` snippet of the region. */
  type Layout =
    "close-label" | "custom" | "text" | "parts" | "pinned" | "compose" | "progress" | "clear-all";

  let { toaster, layout }: { toaster: ToasterStore; layout: Layout } = $props();
</script>

<button type="button">Outside</button>
<Toaster {toaster}>
  {#snippet children(toast)}
    {#if layout === "close-label"}
      <ToastRoot>
        <ToastTitle />
        <ToastClose aria-label="Schließen">×</ToastClose>
      </ToastRoot>
    {:else if layout === "custom"}
      <ToastRoot data-custom="yes">
        <b data-seen="{toast.id}:{toast.title}:{toast.type}">{toast.title}</b>
      </ToastRoot>
    {:else if layout === "text"}
      <ToastRoot>
        <span>{toast.title}</span>
      </ToastRoot>
    {:else if layout === "parts"}
      <ToastRoot>
        <ToastTitle />
        <ToastDescription />
        <ToastAction />
        <ToastClose />
      </ToastRoot>
    {:else if layout === "pinned"}
      <ToastRoot>
        <ToastTitle />
        <ToastAction />
        <ToastClose />
      </ToastRoot>
    {:else if layout === "compose"}
      <ToastRoot as="section">
        <ToastTitle as="h3">Own title</ToastTitle>
        <ToastAction as="a" href="#undo">Own action</ToastAction>
      </ToastRoot>
    {:else if layout === "progress"}
      <ToastRoot>
        <ToastTitle />
        <Progress />
      </ToastRoot>
    {:else}
      <ToastRoot>
        <ToastTitle />
        <ClearAll />
      </ToastRoot>
    {/if}
  {/snippet}
</Toaster>
