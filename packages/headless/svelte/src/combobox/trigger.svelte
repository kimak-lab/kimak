<!--
  @component
  The `<button>` that toggles the list, usually a chevron. It is out of the tab order and never
  takes focus: pressing it keeps focus in the input, which already offers the same through the
  keyboard. It needs an accessible name, so pass an `aria-label`. Leave it empty for the Tailwind
  recipe to draw a chevron. With `as` it composes onto another element and drops the native
  button attributes (`type`, `name`, `value`, `form`, `disabled`) when that element is not a
  button.

  It follows everything the combobox renders except the highlight, the text, and the value, so it
  derives again when the list opens or closes and not when the user types.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import type { ComboboxTriggerProps } from "./types.js";
  import { useShellApi } from "./use-combobox-api.svelte.js";

  let { children, as = "button", ...rest }: ComboboxTriggerProps = $props();
  const { getApi } = useShellApi();
  const merged = $derived(mergeProps(getApi().getTriggerProps(), rest));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
