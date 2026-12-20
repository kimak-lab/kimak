<!--
  @component
  The line between two sets of options. It is decoration, hidden from assistive technology
  (`aria-hidden`): a listbox may contain only options and groups.
-->
<script lang="ts">
  import { connectSelect } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelectContext } from "./context.js";
  import type { SelectSeparatorProps } from "./types.js";

  let { children, as = "div", ...rest }: SelectSeparatorProps = $props();
  const { service } = useSelectContext();
  const merged = $derived(
    mergeProps(connectSelect(service, normalizeProps).getSeparatorProps(), rest),
  );
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
