<!--
  @component
  The line between two sets of options. It is decoration, hidden from assistive technology
  (`aria-hidden`): a listbox may contain only options and groups.
-->
<script lang="ts">
  import { connectCombobox } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useComboboxContext } from "./context.js";
  import type { ComboboxSeparatorProps } from "./types.js";

  let { children, as = "div", ...rest }: ComboboxSeparatorProps = $props();
  const { service } = useComboboxContext();
  const merged = $derived(
    mergeProps(connectCombobox(service, normalizeProps).getSeparatorProps(), rest),
  );
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
