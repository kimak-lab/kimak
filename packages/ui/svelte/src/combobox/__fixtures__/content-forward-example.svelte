<!-- Attributes and refs of the bundled content, and the positioner's props. -->
<script lang="ts">
  import { Combobox, ComboboxContent, ComboboxInput, ComboboxList } from "../index.js";

  let { onRef }: { onRef: (node: HTMLElement | null) => void } = $props();
</script>

<Combobox>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxContent
    ref={onRef}
    class="panel"
    positionerProps={{ class: "wrapper", "data-extra": "" }}
  >
    <ComboboxList aria-label="Fruits" />
  </ComboboxContent>
</Combobox>
