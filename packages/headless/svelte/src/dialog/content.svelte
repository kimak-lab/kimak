<!--
  @component
  The dialog panel (`role="dialog"`), labelled by `DialogTitle` and described by
  `DialogDescription`. While open it starts the dialog behavior (dismissal,
  focus, and for a modal dialog the scroll lock and the inert page). Mounted
  while the dialog is open, with `forceMount`, and until its exit animation
  finishes.
-->
<script lang="ts">
  import { trackDialog } from "@kimak/core";
  import { tick } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useDialogContext } from "./context.js";
  import type { DialogContentProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: DialogContentProps = $props();
  const { getApi, service } = useDialogContext();
  const open = $derived(getApi().open);
  const presence = usePresence(() => ({ present: open, forceMount }));
  const merged = $derived(mergeProps(getApi().getContentProps(), { ref: presence.ref }, rest));

  // Only while open, not during the exit animation, so the page is usable again and focus has
  // returned while the panel animates out. The content's attachment is not guaranteed to have
  // run before this effect when the dialog opens, so wait a tick before `trackDialog` reads
  // `service.refs`.
  $effect(() => {
    if (!open) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackDialog(service);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
