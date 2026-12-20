<!--
  @component
  The visible name of a group. Inside a `ComboboxGroup` it takes the id the group references, so
  an `id` prop is ignored there; alone it takes its own `id` or a generated one. It is not an
  option: it cannot be highlighted or chosen.
-->
<script lang="ts">
  import { connectCombobox } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useComboboxContext, useComboboxGroupLabelId } from "./context.js";
  import type { ComboboxLabelProps } from "./types.js";

  let { children, id, as = "div", ...rest }: ComboboxLabelProps = $props();
  const { service } = useComboboxContext();
  const groupLabelId = useComboboxGroupLabelId();

  const propsId = $props.id();
  const merged = $derived(
    mergeProps(
      connectCombobox(service, normalizeProps).getLabelProps({
        id: groupLabelId ?? id ?? `kimak-${propsId}`,
      }),
      rest,
    ),
  );
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
