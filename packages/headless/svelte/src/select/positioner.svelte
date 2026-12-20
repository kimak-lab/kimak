<!--
  @component
  The fixed-position wrapper that places the list next to the trigger (flipping and shifting to
  stay in view) and sets `--kimak-anchor-width`, `--kimak-available-height`, and the other
  positioner variables. Mounted while the select is open, with `forceMount`, and until the exit
  animations below it finish. While open it starts the select behavior: positioning, dismissal,
  focus on the selected item, and for a modal select the scroll lock and the inert page.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { SelectPositionerProps } from "./types.js";
  import { useShellApi } from "./use-shell-api.svelte.js";
  import { useTrackSelect } from "./use-track-select.svelte.js";

  let { children, as = "div", forceMount = false, ...rest }: SelectPositionerProps = $props();
  const { getApi } = useShellApi();
  const open = $derived(getApi().open);
  useTrackSelect(() => open);
  const presence = usePresence(() => ({ present: open, forceMount }));
  const merged = $derived(mergeProps(getApi().getPositionerProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
