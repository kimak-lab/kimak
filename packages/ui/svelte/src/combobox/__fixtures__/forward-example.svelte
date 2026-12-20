<!-- Attributes and refs of the bundled input: the input's own, and the wrapper's. -->
<script lang="ts">
  import { Combobox, ComboboxInput } from "../index.js";

  let {
    onRef,
    onControlRef,
  }: {
    onRef: (node: HTMLInputElement | null) => void;
    onControlRef: (node: HTMLElement | null) => void;
  } = $props();
</script>

<Combobox>
  <ComboboxInput
    aria-label="Fruit"
    ref={onRef}
    class="mine"
    placeholder="Search…"
    data-testid="text"
    controlProps={{ class: "wrapper", ref: onControlRef }}
  />
</Combobox>
