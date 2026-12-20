<!-- An item whose `disabled` a button in the list changes. -->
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

  let disabled = $state(false);
</script>

<SelectRoot defaultOpen modal={false}>
  <SelectTrigger aria-label="Letters" />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent>
        <SelectItem value="a" {disabled}><SelectItemText>a</SelectItemText></SelectItem>
        <button type="button" onclick={() => (disabled = true)}>Disable a</button>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
