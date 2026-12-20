<!-- A field whose label renders only after the select did, so the field changes under it. -->
<script lang="ts">
  import { FieldLabel, FieldRoot } from "../../field/index.js";
  import {
    SelectContent,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
  } from "../index.js";
  import Option from "./option.svelte";

  let labelled = $state(false);
</script>

<button type="button" onclick={() => (labelled = true)}>Add the label</button>
<FieldRoot>
  {#if labelled}
    <FieldLabel>Fruit</FieldLabel>
  {/if}
  <SelectRoot>
    <SelectTrigger />
    <SelectPortal>
      <SelectPositioner>
        <SelectContent>
          <Option value="apple" label="Apple" />
        </SelectContent>
      </SelectPositioner>
    </SelectPortal>
  </SelectRoot>
</FieldRoot>
