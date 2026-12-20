<!-- A field whose label renders only after the combobox did, so the field changes under it. -->
<script lang="ts">
  import { FieldLabel, FieldRoot } from "../../field/index.js";
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
  } from "../index.js";
  import Option from "./option.svelte";

  let labelled = $state(false);
</script>

<button type="button" onclick={() => (labelled = true)}>Add the label</button>
<FieldRoot>
  {#if labelled}
    <FieldLabel>Fruit</FieldLabel>
  {/if}
  <ComboboxRoot>
    <ComboboxInput />
    <ComboboxPortal>
      <ComboboxPositioner>
        <ComboboxContent>
          <ComboboxList>
            <Option value="apple" label="Apple" />
          </ComboboxList>
        </ComboboxContent>
      </ComboboxPositioner>
    </ComboboxPortal>
  </ComboboxRoot>
</FieldRoot>
