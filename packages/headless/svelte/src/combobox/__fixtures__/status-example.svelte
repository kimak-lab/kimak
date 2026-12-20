<!-- A combobox whose open state, value, text, highlight, and filtering are read through
     `useCombobox`. -->
<script lang="ts">
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
  } from "../index.js";
  import { fruitItems } from "./helpers.js";
  import Option from "./option.svelte";
  import Status from "./status.svelte";
</script>

<ComboboxRoot id="fruit" items={fruitItems}>
  <ComboboxInput aria-label="Fruit" />
  <Status />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          {#snippet item(entry)}
            <Option value={entry.value} label={entry.label} />
          {/snippet}
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
