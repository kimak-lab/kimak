<!--
  @component
  The card. It has no role and is not announced. It can hold links and text: the card stays open
  while the pointer is on it or focus is inside it, and its text can be selected. Mounted while
  the card is open, with `forceMount`, and until its exit animation finishes; `data-state`
  switches to `closed` when the exit starts.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useHoverCardContext } from "./context.js";
  import type { HoverCardContentProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: HoverCardContentProps = $props();
  const { getApi } = useHoverCardContext();
  const presence = usePresence(() => ({ present: getApi().open, forceMount }));
  const merged = $derived(mergeProps(getApi().getContentProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
