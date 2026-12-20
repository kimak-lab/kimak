<!-- A read-only select whose api is captured, to change the value through `setValue`. -->
<script lang="ts">
  import { SelectRoot, SelectTrigger, SelectValue } from "../index.js";
  import { fruitItems } from "./helpers.js";
  import Capture from "./capture.svelte";

  let {
    onCapture,
    onValueChange,
  }: {
    onCapture: (setValue: (next: string) => void) => void;
    onValueChange: (value: string) => void;
  } = $props();
</script>

<SelectRoot readOnly items={fruitItems} {onValueChange}>
  <SelectTrigger aria-label="Fruit">
    <SelectValue />
  </SelectTrigger>
  <Capture {onCapture} />
</SelectRoot>
