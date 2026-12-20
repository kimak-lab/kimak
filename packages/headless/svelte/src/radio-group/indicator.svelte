<!--
  @component
  The `<span>` mark inside a `RadioGroupItem`. Mounted while the item is
  checked (`data-state`), with `forceMount`, and until its exit animation
  finishes when the item is unchecked. Put your icon inside, or leave it empty
  for the Tailwind recipe to draw a dot. It is hidden from assistive
  technology.
-->
<script lang="ts">
  import { connectRadioGroup, selectRadioGroupItemState } from "@kimak/core";
  import { untrack } from "svelte";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useRadioGroupContext, useRadioGroupItemContext } from "./context.js";
  import type { RadioGroupIndicatorProps } from "./types.js";

  let { children, as = "span", forceMount = false, ...rest }: RadioGroupIndicatorProps = $props();
  const { service } = useRadioGroupContext();
  const item = useRadioGroupItemContext();
  const getItemState = useSelector(service, (snapshot) =>
    selectRadioGroupItemState(snapshot, item.value),
  );
  const presence = usePresence(() => ({ present: getItemState().checked, forceMount }));

  const merged = $derived.by(() => {
    // The only dependency on the machine, as in the item: other items' changes do not re-derive
    // these props.
    getItemState();
    const itemProps = { value: item.value, disabled: item.disabled };
    const partProps = untrack(() =>
      connectRadioGroup(service, normalizeProps).getIndicatorProps(itemProps),
    );
    return mergeProps(partProps, { ref: presence.ref }, rest);
  });
</script>

<!-- Children render in an `{#if}`, so an empty indicator has no anchor node and the recipe's
     `:empty` dot shows. -->
{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {#if children}
      {@render children()}
    {/if}
  </svelte:element>
{/if}
