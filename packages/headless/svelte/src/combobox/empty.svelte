<!--
  @component
  The message shown while the list holds no items, such as "No results". Put it next to the list,
  inside the content, not inside the list: a listbox may contain only options and groups. Its
  text is announced once through the shared live region when it appears. It stays mounted while
  it leaves until its exit animation finishes; with `forceMount` it stays in the DOM, `hidden`,
  while the list holds items.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { ComboboxEmptyProps } from "./types.js";
  import { useEmptyApi } from "./use-combobox-api.svelte.js";

  let { children, as = "div", forceMount = false, ...rest }: ComboboxEmptyProps = $props();
  const { getApi } = useEmptyApi();
  const presence = usePresence(() => ({ present: getApi().empty, forceMount }));
  const merged = $derived(
    mergeProps(getApi().getEmptyProps({ forceMount }), { ref: presence.ref }, rest),
  );
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
