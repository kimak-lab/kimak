<!-- Two options whose indicators are always mounted. -->
<script lang="ts">
  import {
    SelectContent,
    SelectItem,
    SelectItemIndicator,
    SelectItemText,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
  } from "../index.js";
</script>

<SelectRoot id="fruit" defaultOpen defaultValue="apple">
  <SelectTrigger aria-label="Fruit" />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent>
        <SelectItem value="apple">
          <SelectItemText>Apple</SelectItemText>
          <SelectItemIndicator forceMount />
        </SelectItem>
        <SelectItem value="plum">
          <SelectItemText>Plum</SelectItemText>
          <SelectItemIndicator forceMount />
        </SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
