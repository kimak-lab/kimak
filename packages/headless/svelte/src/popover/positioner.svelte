<!--
  @component
  The fixed-position wrapper that places the content next to the trigger
  (flipping and shifting to stay in view). Mounted while the popover is open,
  with `forceMount`, and until the exit animations below it finish. Starts the
  popover behavior (dismiss, focus, positioning) while open.
-->
<script lang="ts">
  import { trackPopover } from "@kimak/core";
  import { tick } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { usePopoverContext } from "./context.js";
  import type { PopoverPositionerProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: PopoverPositionerProps = $props();
  const { getApi, service } = usePopoverContext();
  const open = $derived(getApi().open);
  const presence = usePresence(() => ({ present: open, forceMount }));
  const merged = $derived(mergeProps(getApi().getPositionerProps(), { ref: presence.ref }, rest));

  // Only while open, not during the exit animation. The content's attachment
  // is not guaranteed to have run before this effect when the popover opens,
  // so wait a tick before `trackPopover` reads `service.refs`.
  $effect(() => {
    if (!open) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackPopover(service);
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
