<!-- An item that a button disables. -->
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

  let disabled = $state(false);
</script>

<ComboboxRoot defaultOpen>
  <ComboboxInput aria-label="Letters" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Letters">
          <ComboboxItem value="a" {disabled}>
            <ComboboxItemText>a</ComboboxItemText>
          </ComboboxItem>
        </ComboboxList>
        <button type="button" onclick={() => (disabled = true)}>Disable a</button>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
