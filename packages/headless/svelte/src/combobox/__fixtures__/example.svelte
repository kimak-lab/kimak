<!-- A labelled combobox with a clear button, a trigger, and the six fruit options: the second is
     disabled. With the `elements` layout the fourth and fifth are in a group named "Berries" and
     a separator sits before the group. An empty message sits before the list. A button follows
     the combobox, outside it. -->
<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    ComboboxClear,
    ComboboxContent,
    ComboboxControl,
    ComboboxEmpty,
    ComboboxGroup,
    ComboboxInput,
    ComboboxLabel,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
    ComboboxSeparator,
    ComboboxTrigger,
    type ComboboxInputProps,
    type ComboboxItemFilter,
    type ComboboxRootProps,
  } from "../index.js";
  import { fruitItems } from "./helpers.js";
  import Option from "./option.svelte";

  let {
    forceMount = false,
    inputProps = {},
    label = "Fruit",
    layout = "items",
    filter,
    extra,
    noClear = false,
    id = "fruit",
    items = fruitItems,
    value = $bindable(),
    inputValue = $bindable(),
    open = $bindable(),
    ...rootProps
  }: Omit<ComboboxRootProps, "children"> & {
    /** Keeps the positioner, the content, and the empty part mounted while closed. */
    forceMount?: boolean;
    /** Props of the visible input. */
    inputProps?: ComboboxInputProps;
    /** The text of the label. `null` renders none (the input is then named by `aria-label`). */
    label?: string | null;
    /**
     * `"items"` renders the options through the `item` snippet of the list (they narrow as the
     * user types); `"elements"` renders fixed elements, a group, and a separator, which the
     * consumer would have to filter.
     */
    layout?: "items" | "elements";
    /** The `filter` of the list, with the `item` snippet. Absent is the default matcher. */
    filter?: ComboboxItemFilter | null;
    /** Rendered inside the content after the list. */
    extra?: Snippet;
    /** Renders no clear button. */
    noClear?: boolean;
  } = $props();
</script>

{#if label !== null}
  <label for={id}>{label}</label>
{/if}
<ComboboxRoot {id} {items} bind:value bind:inputValue bind:open {...rootProps}>
  <ComboboxControl>
    <ComboboxInput placeholder="Search fruit" {...inputProps} />
    {#if !noClear}
      <ComboboxClear aria-label="Clear" />
    {/if}
    <ComboboxTrigger aria-label="Show options" />
  </ComboboxControl>
  <ComboboxPortal>
    <ComboboxPositioner {forceMount}>
      <ComboboxContent {forceMount}>
        <ComboboxEmpty {forceMount}>No results</ComboboxEmpty>
        {#if layout === "items"}
          <ComboboxList aria-label="Fruits" {filter}>
            {#snippet item(fruit)}
              <Option value={fruit.value} label={fruit.label} disabled={fruit.disabled} />
            {/snippet}
          </ComboboxList>
        {:else}
          <ComboboxList aria-label="Fruits">
            <Option value="apple" label="Apple" />
            <Option value="banana" label="Banana" disabled />
            <Option value="cherry" label="Cherry" />
            <ComboboxSeparator />
            <ComboboxGroup>
              <ComboboxLabel>Berries</ComboboxLabel>
              <Option value="blueberry" label="Blueberry" />
              <Option value="cranberry" label="Cranberry" />
            </ComboboxGroup>
            <Option value="plum" label="Plum" />
          </ComboboxList>
        {/if}
        {@render extra?.()}
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
<button type="button">Outside</button>
