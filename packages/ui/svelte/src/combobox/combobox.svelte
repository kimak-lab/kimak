<!--
  @component
  The combobox root: runs the machine and provides it to `ComboboxInput`, `ComboboxContent`, and
  the other parts. Renders no element. Supports `bind:value` (always an array), `bind:inputValue`,
  and `bind:open` next to `onValueChange`, `onInputValueChange`, and `onOpenChange`. Inside a
  `Field` it is the field's control. The parts are also reachable as `Combobox.Input`,
  `Combobox.Content`, and so on.

  The component does not filter. With `items` here and an `item` snippet in `ComboboxList` it
  renders the options that match the text; otherwise render them yourself.

  ```svelte
  <Combobox items={fruits} name="fruit" bind:value>
    <ComboboxInput placeholder="Search fruit…" aria-label="Fruit" />
    <ComboboxContent>
      <ComboboxEmpty>No results.</ComboboxEmpty>
      <ComboboxList aria-label="Fruits">
        {#snippet item(fruit)}
          <ComboboxItem value={fruit.value} disabled={fruit.disabled}>{fruit.label}</ComboboxItem>
        {/snippet}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
  ```
-->
<script lang="ts">
  import { ComboboxRoot, type ComboboxRootProps } from "@kimak/headless-svelte/combobox";

  /**
   * Props of the sugar `Combobox`: the combobox machine props (`value`, `onValueChange`,
   * `inputValue`, `items`, `multiple`, `name`, …) and the parts.
   */
  export type ComboboxProps = ComboboxRootProps;

  let {
    value = $bindable(),
    inputValue = $bindable(),
    open = $bindable(),
    children,
    ...props
  }: ComboboxProps = $props();
</script>

<ComboboxRoot bind:value bind:inputValue bind:open {...props}>
  {@render children?.()}
</ComboboxRoot>
