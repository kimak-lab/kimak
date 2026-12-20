<!--
  @component
  The `<div>` that is shown while the collapsible is open. Mounted while open,
  with `forceMount` (then `hidden` while closed), and until its exit animation
  finishes; `data-state` switches to `closed` when the exit starts. While it is
  mounted it carries its natural size in `--kimak-collapsible-content-height`
  and `--kimak-collapsible-content-width`, so CSS can animate to and from it.
  Content that is open on the first render does not play its opening animation.
-->
<script lang="ts">
  import { trackCollapsibleContent } from "@kimak/core";
  import { tick, untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useCollapsibleContext } from "./context.js";
  import type { CollapsibleContentProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: CollapsibleContentProps = $props();
  const { getApi, service } = useCollapsibleContext();
  const open = $derived(getApi().open);
  const presence = usePresence(() => ({ present: open, forceMount }));
  const merged = $derived(
    mergeProps(getApi().getContentProps({ forceMount }), { ref: presence.ref }, rest),
  );

  // Content that is open on its first render does not play its opening animation. That ends with
  // the first change of the open state: later mounts (reopening) must animate. Plain variables:
  // the mount effect reads them once, when it starts, and must not depend on them.
  const initialOpen = untrack(() => open);
  let changed = false;
  $effect(() => {
    if (open !== initialOpen) changed = true;
  });

  // While mounted, not only while open: the closing animation still needs the variables. The
  // effect watches `data-state` itself, so a change of the open state does not restart it.
  // Declared after the effect above, which runs first in the same flush. The content's
  // attachment is not guaranteed to have run before this effect when the content mounts, so wait
  // a tick before reading `service.refs`.
  $effect(() => {
    if (!presence.mounted) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      const node = service.refs.content;
      if (cancelled || !node) return;
      stop = trackCollapsibleContent(node, { suppressInitialAnimation: initialOpen && !changed });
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
