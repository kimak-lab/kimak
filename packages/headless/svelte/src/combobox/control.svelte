<!--
  @component
  The `<div>` that wraps the input and its buttons. The list is anchored to it, so the list is as
  wide as the whole control. A press on it that is not on the input keeps focus in the input. It
  carries `data-focus` while the input has focus, which the recipe draws as the focus ring of the
  whole control.

  It derives again when the input gains or loses focus and when the combobox opens or closes, not
  when the text or the highlight changes.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import type { ComboboxControlProps } from "./types.js";
  import { useControlApi } from "./use-combobox-api.svelte.js";

  let { children, as = "div", ...rest }: ComboboxControlProps = $props();
  const { getApi } = useControlApi();
  const merged = $derived(mergeProps(getApi().getControlProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
