<!-- The `item` snippet with the position among the visible options as `data-index`. -->
<script lang="ts">
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemText,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
  } from "../index.js";
  import { fruitItems } from "./helpers.js";
</script>

<ComboboxRoot id="fruit" items={fruitItems}>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          {#snippet item(entry, index)}
            <ComboboxItem value={entry.value} data-index={index}>
              <ComboboxItemText>{entry.label}</ComboboxItemText>
            </ComboboxItem>
          {/snippet}
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
