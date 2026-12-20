<!-- Attributes and a ref of the bundled item. -->
<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
  } from "../index.js";

  let {
    onRef,
    onClick,
  }: { onRef: (node: HTMLElement | null) => void; onClick: (event: MouseEvent) => void } = $props();
</script>

<Combobox>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxContent>
    <ComboboxList aria-label="Fruits">
      <ComboboxItem value="a" ref={onRef} class="row" onclick={onClick}>A</ComboboxItem>
    </ComboboxList>
  </ComboboxContent>
</Combobox>
