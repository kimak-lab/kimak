<!-- The consumer's attributes and handlers on the input and an item. -->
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
    onKeydown,
    onItemClick,
    onValueChange,
  }: {
    onKeydown: (event: KeyboardEvent) => void;
    onItemClick: (event: MouseEvent) => void;
    onValueChange: (value: string[]) => void;
  } = $props();
</script>

<ComboboxRoot defaultOpen {onValueChange}>
  <ComboboxInput aria-label="Fruit" class="mine" data-slot="mine" onkeydown={onKeydown} />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          <ComboboxItem value="plum" onclick={onItemClick}>
            <ComboboxItemText>Plum</ComboboxItemText>
          </ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
