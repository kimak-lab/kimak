<!-- A button inside the list changes state that the list shows, so its content derives again. -->
<script lang="ts">
  import {
    SelectContent,
    SelectItem,
    SelectItemText,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
  } from "../index.js";

  let count = $state(0);
</script>

<SelectRoot defaultOpen>
  <SelectTrigger aria-label="Fruit" />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent aria-label="Fruit">
        <SelectItem value="a"><SelectItemText>A {count}</SelectItemText></SelectItem>
        <button type="button" onclick={() => (count += 1)}>Count</button>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
