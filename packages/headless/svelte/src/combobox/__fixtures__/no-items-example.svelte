<!-- An `item` snippet and no `items` on the root. -->
<script lang="ts">
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
  } from "../index.js";
</script>

<ComboboxRoot id="fruit">
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          {#snippet item()}
            <p>never</p>
          {/snippet}
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
