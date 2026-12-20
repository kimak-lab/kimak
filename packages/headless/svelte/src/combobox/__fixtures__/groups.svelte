<!-- The options laid out by the consumer from `useComboboxItems`: the berries in a group. -->
<script lang="ts">
  import { untrack } from "svelte";
  import type { ComboboxItemData } from "@kimak/core";
  import {
    ComboboxGroup,
    ComboboxLabel,
    useComboboxItems,
    type ComboboxItemFilter,
  } from "../index.js";
  import Option from "./option.svelte";

  let {
    filter,
    onItems,
    count = 0,
  }: {
    filter?: ComboboxItemFilter | null;
    /** Called with the visible options after mount and whenever what this reads changes. */
    onItems?: (items: readonly ComboboxItemData[]) => void;
    /** Another thing the effect reads, to run it for a reason other than the options. */
    count?: number;
  } = $props();

  // The matcher is chosen once, as the hook asks.
  const getItems = useComboboxItems(untrack(() => filter));
  const berries = $derived(getItems().filter((entry) => entry.label.endsWith("berry")));
  const others = $derived(getItems().filter((entry) => !entry.label.endsWith("berry")));

  $effect(() => {
    void count;
    onItems?.(getItems());
  });
</script>

{#each others as entry (entry.value)}
  <Option value={entry.value} label={entry.label} disabled={entry.disabled} />
{/each}
{#if berries.length > 0}
  <ComboboxGroup>
    <ComboboxLabel>Berries</ComboboxLabel>
    {#each berries as entry (entry.value)}
      <Option value={entry.value} label={entry.label} />
    {/each}
  </ComboboxGroup>
{/if}
