<!--
  @component
  The fixed-position wrapper that places the content next to the trigger (flipping and shifting
  to stay in view). Mounted while the tooltip is open, with `forceMount`, and until the exit
  animations below it finish. Starts the tooltip behavior (positioning, dismissal, scroll, group)
  while open.
-->
<script lang="ts">
  import { trackTooltip } from "@kimak/core";
  import { tick } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useTooltipContext } from "./context.js";
  import type { TooltipPositionerProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: TooltipPositionerProps = $props();
  const { getApi, service } = useTooltipContext();
  const open = $derived(getApi().open);
  const presence = usePresence(() => ({ present: open, forceMount }));
  const merged = $derived(mergeProps(getApi().getPositionerProps(), { ref: presence.ref }, rest));

  // Only while open, not during the exit animation: the tooltip is already closed then, so it no
  // longer holds its place in the group or listens for Escape. The content's attachment is not
  // guaranteed to have run before this effect when the tooltip opens, so wait a tick before
  // `trackTooltip` reads `service.refs`.
  $effect(() => {
    if (!open) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackTooltip(service);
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
