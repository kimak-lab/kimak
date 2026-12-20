<!--
  @component
  The `<button>` that clears the selection and the text and keeps focus in the input. It is
  rendered only while there is something to clear (text or a selection), always with
  `forceMount` (then `hidden` while there is nothing to clear), and stays mounted while it leaves
  until its exit animation finishes. It is out of the tab order, so it needs an accessible name:
  pass an `aria-label`. Leave it empty for the Tailwind recipe to draw a cross.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import type { ComboboxClearProps } from "./types.js";
  import { useClearApi } from "./use-combobox-api.svelte.js";

  let { children, as = "button", forceMount = false, ...rest }: ComboboxClearProps = $props();
  const { getApi } = useClearApi();
  const presence = usePresence(() => ({ present: getApi().clearable, forceMount }));
  const merged = $derived(
    mergeProps(getApi().getClearProps({ forceMount }), { ref: presence.ref }, rest),
  );
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...host}>
    {@render children?.()}
  </svelte:element>
{/if}
