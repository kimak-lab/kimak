<!--
  @component
  The `role="listbox"` panel, labelled by the field's label inside a field and by the trigger
  otherwise. Its handlers move focus between the items with the arrow keys, Home, End, and
  typeahead, select the focused item with Enter or Space, and close the list on Tab. Mounted
  while the select is open, with `forceMount`, and until its exit animation finishes;
  `data-state` switches to `closed` when the exit starts.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { SelectContentProps } from "./types.js";
  import { useShellApi } from "./use-shell-api.svelte.js";

  let { children, as = "div", forceMount = false, ...rest }: SelectContentProps = $props();
  const { getApi } = useShellApi();
  const presence = usePresence(() => ({ present: getApi().open, forceMount }));
  const merged = $derived(mergeProps(getApi().getContentProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
