<!-- A combobox without `items` whose list renders its option only once the button is pressed, so
     the label of the selected value is learned after the text has been written. -->
<script lang="ts">
  import {
    ComboboxContent,
    ComboboxControl,
    ComboboxInput,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
    ComboboxTrigger,
  } from "../index.js";
  import Option from "./option.svelte";

  let shown = $state(false);
</script>

<button type="button" onclick={() => (shown = true)}>Show the option</button>
<ComboboxRoot id="fruit" defaultValue={["cherry"]}>
  <ComboboxControl>
    <ComboboxInput aria-label="Fruit" />
    <ComboboxTrigger aria-label="Show options" />
  </ComboboxControl>
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          {#if shown}
            <Option value="cherry" label="Cherry" />
          {/if}
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
