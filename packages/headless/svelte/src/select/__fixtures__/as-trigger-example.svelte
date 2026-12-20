<!-- A trigger composed onto a `<div>`, with an item on a `<li>`. -->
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

  let { onValueChange }: { onValueChange?: (value: string) => void } = $props();
</script>

<SelectRoot id="fruit" name="fruit" defaultValue="apple" items={fruitItems} {onValueChange}>
  <SelectTrigger as="div" tabindex={0} aria-label="Fruit">
    <SelectValue />
  </SelectTrigger>
  <SelectPortal>
    <SelectPositioner>
      <SelectContent>
        <SelectItem value="apple" as="li" data-custom="">
          <SelectItemText>Apple</SelectItemText>
        </SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
