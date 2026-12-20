<!-- A select whose open state, value, label, and highlight are read through `useSelect`. -->
<script lang="ts">
  import {
    SelectContent,
    SelectItem,
    SelectItemText,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
    SelectValue,
  } from "../index.js";
  import { fruitItems } from "./helpers.js";
  import Status from "./status.svelte";
</script>

<SelectRoot id="fruit" items={fruitItems}>
  <SelectTrigger aria-label="Fruit">
    <SelectValue />
  </SelectTrigger>
  <Status />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent>
        <SelectItem value="apple"><SelectItemText>Apple</SelectItemText></SelectItem>
        <SelectItem value="cherry"><SelectItemText>Cherry</SelectItemText></SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
