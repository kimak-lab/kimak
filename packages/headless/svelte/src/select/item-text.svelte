<!--
  @component
  The `<span>` that holds the label of an option. It is the text the trigger shows while the
  option is selected and the text typeahead matches, so put icons and badges outside it.
-->
<script lang="ts">
  import { connectSelect } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelectContext, useSelectItemContext } from "./context.js";
  import type { SelectItemTextProps } from "./types.js";

  let { children, as = "span", ...rest }: SelectItemTextProps = $props();
  const item = useSelectItemContext("SelectItemText");
  const { service } = useSelectContext();
  // Its props never change with the select's state, so it does not subscribe.
  const merged = $derived(
    mergeProps(
      connectSelect(service, normalizeProps).getItemTextProps({ value: item.value }),
      rest,
    ),
  );
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
