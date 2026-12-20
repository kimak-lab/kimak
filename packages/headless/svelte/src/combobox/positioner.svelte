<!--
  @component
  The fixed-position wrapper that places the list next to the control (flipping and shifting to
  stay in view) and sets `--kimak-anchor-width`, `--kimak-available-height`, and the other
  positioner variables. Mounted while the combobox is open, with `forceMount`, and until the
  exit animations below it finish. While open it starts the combobox behavior: dismissal,
  positioning against the control, reading the items for the empty message and the highlight,
  and scrolling the highlight into view.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { ComboboxPositionerProps } from "./types.js";
  import { usePlacementApi } from "./use-combobox-api.svelte.js";
  import { useTrackCombobox } from "./use-track-combobox.svelte.js";

  let { children, as = "div", forceMount = false, ...rest }: ComboboxPositionerProps = $props();
  const { getApi } = usePlacementApi();
  const open = $derived(getApi().open);
  // Effects run while open only. During the exit animation the list is already closed.
  useTrackCombobox(() => open);
  const presence = usePresence(() => ({ present: open, forceMount }));
  const merged = $derived(mergeProps(getApi().getPositionerProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
