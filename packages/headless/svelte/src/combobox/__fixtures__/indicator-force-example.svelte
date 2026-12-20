<!-- Two options whose indicators are always mounted. -->
<script lang="ts">
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemIndicator,
    ComboboxItemText,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
  } from "../index.js";
</script>

<ComboboxRoot id="fruit" defaultOpen defaultValue={["apple"]}>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          <ComboboxItem value="apple">
            <ComboboxItemText>Apple</ComboboxItemText>
            <ComboboxItemIndicator forceMount />
          </ComboboxItem>
          <ComboboxItem value="plum">
            <ComboboxItemText>Plum</ComboboxItemText>
            <ComboboxItemIndicator forceMount />
          </ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
