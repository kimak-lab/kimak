<!-- A disabled item and an enabled one, each with an `onclick` of the consumer. -->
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

  let { onclick }: { onclick: (event: MouseEvent) => void } = $props();
</script>

<SelectRoot defaultOpen>
  <SelectTrigger aria-label="Fruit" />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent>
        <SelectItem value="apple" disabled {onclick}>
          <SelectItemText>Apple</SelectItemText>
        </SelectItem>
        <SelectItem value="plum" {onclick}>
          <SelectItemText>Plum</SelectItemText>
        </SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
