<!--
  @component
  The `<span>` that holds the label of an option. It is the text the input shows while the option
  is selected, so put icons and badges outside it.

  It follows the combobox's `id`, which its own id is built from, and nothing else.
-->
<script lang="ts">
  import { connectCombobox } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useComboboxContext, useComboboxItemContext } from "./context.js";
  import type { ComboboxItemTextProps } from "./types.js";

  let { children, as = "span", ...rest }: ComboboxItemTextProps = $props();
  const item = useComboboxItemContext("ComboboxItemText");
  const { service } = useComboboxContext();
  const getId = useSelector(service, (snapshot) => snapshot.props.id);
  const merged = $derived.by(() => {
    getId();
    return mergeProps(
      connectCombobox(service, normalizeProps).getItemTextProps({ value: item.value }),
      rest,
    );
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
