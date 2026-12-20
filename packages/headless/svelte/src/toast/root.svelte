<!--
  @component
  Renders one toast: a live region (`role="status"`, or `role="alert"` for an error). It stays in
  the DOM with `data-state="closed"` after the toast is dismissed, until its exit animation
  finishes, and then asks the toaster to remove the toast, once.

  Exactly one `ToastRoot` belongs in the `children` snippet of a `Toaster`, around everything
  else: without it the toast is never removed from the store.
-->
<script lang="ts">
  import { connectToaster } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { ToastRootProps } from "./types.js";
  import { useToastPart } from "./use-toast.svelte.js";

  let { as = "div", children, ...rest }: ToastRootProps = $props();
  const { toaster, id, getToast } = useToastPart("ToastRoot");

  const presence = usePresence(() => ({ present: getToast()?.state === "open" }));
  const merged = $derived.by(() => {
    // `getRootProps` takes the toast from the store: derive again when it changes.
    getToast();
    return mergeProps(
      connectToaster(toaster, normalizeProps).getRootProps(id),
      { ref: presence.ref },
      rest,
    );
  });

  // Once, when the exit is over. It also runs for a toast that was already closed when the region
  // mounted. A plain variable keeps a later run of the effect from asking again: a second
  // `remove` would be a no-op, but the call is part of the contract.
  let removed = false;
  $effect(() => {
    if (presence.mounted || removed) return;
    removed = true;
    toaster.remove(id);
  });
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
