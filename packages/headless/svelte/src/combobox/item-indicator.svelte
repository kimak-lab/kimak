<!--
  @component
  The decorative `<span aria-hidden>` mark of an option. Rendered only inside the selected item
  (always with `forceMount`), and kept mounted when it leaves until its exit animation finishes.
  Put your icon inside, or leave it empty for the Tailwind recipe to draw a check.
-->
<script lang="ts">
  import { connectCombobox, selectComboboxItemState } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useComboboxContext, useComboboxItemContext } from "./context.js";
  import type { ComboboxItemIndicatorProps } from "./types.js";

  let { children, as = "span", forceMount = false, ...rest }: ComboboxItemIndicatorProps = $props();
  const item = useComboboxItemContext("ComboboxItemIndicator");
  const { service } = useComboboxContext();
  const getSelected = useSelector(
    service,
    (snapshot) => selectComboboxItemState(snapshot, item.value).selected,
  );
  const selected = $derived(getSelected());
  const presence = usePresence(() => ({ present: selected, forceMount }));

  // Follows the item's selected state and the consumer's props, not the combobox.
  const merged = $derived(
    mergeProps(
      connectCombobox(service, normalizeProps).getItemIndicatorProps({ selected }),
      { ref: presence.ref },
      rest,
    ),
  );
</script>

<!-- Children render in an `{#if}`, so an empty indicator has no anchor node and the recipe's
     `:empty` check shows. -->
{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {#if children}
      {@render children()}
    {/if}
  </svelte:element>
{/if}
