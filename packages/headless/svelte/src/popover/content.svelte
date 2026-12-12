<!--
  @component
  The popover surface (`role="dialog"`). Mounted while the popover is open,
  with `forceMount`, and until its exit animation finishes; `data-state`
  switches to `closed` when the exit starts. Focus moves into it on open.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { usePopoverContext } from "./context.js";
  import type { PopoverContentProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: PopoverContentProps = $props();
  const { getApi } = usePopoverContext();
  const presence = usePresence(() => ({ present: getApi().open, forceMount }));
  const merged = $derived(mergeProps(getApi().getContentProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
