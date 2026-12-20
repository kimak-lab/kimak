<script lang="ts">
  import {
    SelectContent,
    SelectItem,
    SelectItemText,
    SelectPortal,
    SelectPositioner,
  } from "../index.js";
</script>

<SelectPortal>
  <SelectPositioner>
    <SelectContent>
      <SelectItem value="a"><SelectItemText>a</SelectItemText></SelectItem>
      <SelectItem value="b"><SelectItemText>b</SelectItemText></SelectItem>
    </SelectContent>
  </SelectPositioner>
</SelectPortal>
