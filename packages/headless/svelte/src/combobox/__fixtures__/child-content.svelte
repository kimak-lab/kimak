<script lang="ts">
  import {
    ComboboxContent,
    ComboboxItem,
    ComboboxItemText,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
  } from "../index.js";
</script>

<ComboboxPortal>
  <ComboboxPositioner>
    <ComboboxContent>
      <ComboboxList aria-label="Letters">
        <ComboboxItem value="a"><ComboboxItemText>a</ComboboxItemText></ComboboxItem>
        <ComboboxItem value="b"><ComboboxItemText>b</ComboboxItemText></ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  </ComboboxPositioner>
</ComboboxPortal>
