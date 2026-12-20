<!--
  @component
  The `role="menu"` panel, labelled by the trigger. Its handlers move the highlight with the arrow
  keys, Home, End, and typeahead, activate the highlighted item, and close the menu on Tab. Mounted
  while the menu is open, with `forceMount`, and until its exit animation finishes; `data-state`
  switches to `closed` when the exit starts.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { DropdownMenuContentProps } from "./types.js";
  import { useShellApi } from "./use-shell-api.svelte.js";

  let { children, as = "div", forceMount = false, ...rest }: DropdownMenuContentProps = $props();
  const { getApi } = useShellApi();
  const presence = usePresence(() => ({ present: getApi().open, forceMount }));
  const merged = $derived(mergeProps(getApi().getContentProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
