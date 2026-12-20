<!-- A list rendered into a container of the caller. -->
<script lang="ts">
  import { Combobox, ComboboxContent, ComboboxInput, ComboboxList } from "../index.js";

  let { container }: { container: HTMLElement } = $props();
</script>

<Combobox>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxContent {container}>
    <ComboboxList aria-label="Fruits" />
  </ComboboxContent>
</Combobox>
