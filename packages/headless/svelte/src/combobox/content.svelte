<!--
  @component
  The popup surface that holds the list and the empty message. A press anywhere on it keeps focus
  in the input. Mounted while the combobox is open, with `forceMount`, and until its exit
  animation finishes; `data-state` switches to `closed` when the exit starts.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { ComboboxContentProps } from "./types.js";
  import { usePlacementApi } from "./use-combobox-api.svelte.js";

  let { children, as = "div", forceMount = false, ...rest }: ComboboxContentProps = $props();
  const { getApi } = usePlacementApi();
  const presence = usePresence(() => ({ present: getApi().open, forceMount }));
  const merged = $derived(mergeProps(getApi().getContentProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
