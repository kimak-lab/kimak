<!-- An item whose `textValue` differs from its text. -->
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
</script>

<SelectRoot defaultOpen>
  <SelectTrigger aria-label="Fruit" />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent>
        <SelectItem value="a" textValue="Zebra"><SelectItemText>Alpha</SelectItemText></SelectItem>
        <SelectItem value="b"><SelectItemText>Beta</SelectItemText></SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
