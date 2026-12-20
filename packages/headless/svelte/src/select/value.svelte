<!--
  @component
  The `<span>` inside the trigger that shows the label of the selected option, or `placeholder`
  while nothing is selected. Its children replace both. The label comes from `items`, else from
  the item text last seen in the list, else it is the value itself.

  It follows the label and its own id only, so it derives again when the label changes and the
  trigger around it does not.
-->
<script lang="ts">
  import {
    connectSelect,
    getSelectIds,
    getSelectValueLabel,
    type SelectContext,
    type SelectProps as CoreSelectProps,
    type Snapshot,
  } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useSelectContext } from "./context.js";
  import type { SelectValueProps } from "./types.js";

  let { children, as = "span", placeholder, ...rest }: SelectValueProps = $props();
  const { service } = useSelectContext();

  const getSlice = useSelector(
    service,
    ({ context, props }: Snapshot<SelectContext, CoreSelectProps>) => ({
      label: getSelectValueLabel(context, props),
      id: getSelectIds(props).value,
    }),
  );
  const label = $derived(getSlice().label);
  const merged = $derived.by(() => {
    getSlice();
    return mergeProps(connectSelect(service, normalizeProps).getValueProps(), rest);
  });
</script>

<svelte:element this={as} {...merged}>
  {#if children}
    {@render children()}
  {:else}
    {label ?? placeholder}
  {/if}
</svelte:element>
