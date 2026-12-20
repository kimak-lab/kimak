<!--
  @component
  The `role="tooltip"` bubble. The trigger references it with `aria-describedby` while it is
  open. It is never focusable: keep text in it, not buttons or links. Mounted while the tooltip
  is open, with `forceMount`, and until its exit animation finishes; `data-state` switches to
  `closed` when the exit starts.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useTooltipContext } from "./context.js";
  import type { TooltipContentProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: TooltipContentProps = $props();
  const { getApi } = useTooltipContext();
  const presence = usePresence(() => ({ present: getApi().open, forceMount }));
  const merged = $derived(mergeProps(getApi().getContentProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
