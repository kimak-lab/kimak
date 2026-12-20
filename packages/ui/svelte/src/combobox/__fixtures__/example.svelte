<!-- A combobox with an input, an empty message, and the options of `fruits` through the `item`
     snippet of the list. -->
<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    type ComboboxProps,
  } from "../index.js";
  import { fruits } from "./fruits.js";

  let {
    value = $bindable(),
    inputValue = $bindable(),
    open = $bindable(),
    ...props
  }: Omit<ComboboxProps, "children"> = $props();
</script>

<Combobox items={fruits} bind:value bind:inputValue bind:open {...props}>
  <ComboboxInput aria-label="Fruit" placeholder="Search fruit" class="field" />
  <ComboboxContent class="panel">
    <ComboboxEmpty>No results.</ComboboxEmpty>
    <ComboboxList aria-label="Fruits" class="list">
      {#snippet item(fruit)}
        <ComboboxItem value={fruit.value} disabled={fruit.disabled}>{fruit.label}</ComboboxItem>
      {/snippet}
    </ComboboxList>
  </ComboboxContent>
</Combobox>
