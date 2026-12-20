<!-- A disabled item with an `onclick` of its own. -->
<script lang="ts">
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemText,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
  } from "../index.js";

  let {
    onValueChange,
    onClick,
  }: { onValueChange: (value: string[]) => void; onClick: (event: MouseEvent) => void } = $props();
</script>

<ComboboxRoot defaultOpen {onValueChange}>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          <ComboboxItem value="banana" disabled onclick={onClick}>
            <ComboboxItemText>Banana</ComboboxItemText>
          </ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
