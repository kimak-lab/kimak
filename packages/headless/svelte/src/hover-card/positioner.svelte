<!--
  @component
  The fixed-position wrapper that places the content next to the trigger (flipping and shifting
  to stay in view). Mounted while the card is open, with `forceMount`, and until the exit
  animations below it finish. Starts the hover card behavior (positioning, dismissal, scroll, and
  the focus that moves in and out of the content) while open.
-->
<script lang="ts">
  import { trackHoverCard } from "@kimak/core";
  import { tick } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useHoverCardContext } from "./context.js";
  import type { HoverCardPositionerProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: HoverCardPositionerProps = $props();
  const { getApi, service } = useHoverCardContext();
  const open = $derived(getApi().open);
  const presence = usePresence(() => ({ present: open, forceMount }));
  const merged = $derived(mergeProps(getApi().getPositionerProps(), { ref: presence.ref }, rest));

  // Only while open, not during the exit animation: the card is already closed then, so it no
  // longer listens for Escape. The content's attachment is not guaranteed to have run before
  // this effect when the card opens, so wait a tick before `trackHoverCard` reads
  // `service.refs`. It must get the service that `connectHoverCard` got: core keeps the hover
  // controller per service object.
  $effect(() => {
    if (!open) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackHoverCard(service);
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
