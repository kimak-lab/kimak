<!--
  @component
  One toast of a `Toaster`: it follows its own toast only and provides its id to the parts below.
  It is keyed by id in the list, so a toast that arrives or leaves does not re-derive the ones
  that stay, and a change to one toast reaches that item and no other. Internal: use `Toaster`.
-->
<script lang="ts">
  import ToastAction from "./action.svelte";
  import ToastClose from "./close.svelte";
  import { provideToastItem, useToastRegion } from "./context.js";
  import ToastDescription from "./description.svelte";
  import ToastRoot from "./root.svelte";
  import ToastTitle from "./title.svelte";
  import type { ToastRenderer } from "./types.js";
  import { selectToast } from "@kimak/core";

  let { id, children }: { id: string; children?: ToastRenderer } = $props();

  const { getSnapshot } = useToastRegion();
  provideToastItem({
    get id() {
      return id;
    },
  });

  // The store replaces a toast object when that toast changes and keeps it otherwise, so the
  // derived only changes for this toast.
  const toast = $derived(selectToast(getSnapshot(), id));
</script>

{#snippet defaultToast(current: NonNullable<typeof toast>)}
  <ToastRoot>
    {#if current.title}
      <ToastTitle />
    {/if}
    {#if current.description}
      <ToastDescription />
    {/if}
    <ToastAction />
    <ToastClose />
  </ToastRoot>
{/snippet}

{#if toast}
  {#if children}
    {@render children(toast)}
  {:else}
    {@render defaultToast(toast)}
  {/if}
{/if}
