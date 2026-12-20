<!-- An option composed onto a link. -->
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

  let { onValueChange }: { onValueChange: (value: string[]) => void } = $props();
</script>

<ComboboxRoot defaultOpen {onValueChange}>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          <ComboboxItem value="apple" as="a" href="#apple">
            <ComboboxItemText>Apple</ComboboxItemText>
          </ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
