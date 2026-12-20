<!--
  @component
  The `role="listbox"` that holds the items, the groups, and the separators. Keep it rendered
  while the popup is open, even when it holds no items: the empty message is a sibling of it. It
  is named by the field's label inside a field; otherwise pass an `aria-label` or
  `aria-labelledby`.

  With an `item` snippet and `items` on the root it renders the visible options itself: typing
  narrows the list, and an option that stays in it does not derive again. The list follows the
  visible options and not the highlight. Without that snippet it renders its children as they
  are, and then the consumer renders the options that match.

  ```svelte
  <ComboboxList aria-label="Fruits">
    {#snippet item(fruit)}
      <ComboboxItem value={fruit.value}>{fruit.label}</ComboboxItem>
    {/snippet}
  </ComboboxList>
  ```
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import type { ComboboxListProps } from "./types.js";
  import { useShellApi } from "./use-combobox-api.svelte.js";
  import { useVisibleItems } from "./use-combobox-items.svelte.js";

  // `filter` has no fallback: absent is the default matcher, `null` never filters.
  let { children, item, filter, as = "div", ...rest }: ComboboxListProps = $props();
  const { getApi } = useShellApi();
  // Read only inside the `item` branch below, so a list of elements does not follow the text.
  const getVisible = useVisibleItems(() => filter);
  const merged = $derived(mergeProps(getApi().getListProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {#if item}
    {#each getVisible() as option, index (option.value)}
      {@render item(option, index)}
    {/each}
  {:else}
    {@render children?.()}
  {/if}
</svelte:element>
