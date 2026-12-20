<!-- A combobox whose api is captured, to change the value and the text through `setValue` and
     `setInputValue`. -->
<script lang="ts">
  import { ComboboxInput, ComboboxRoot } from "../index.js";
  import Capture from "./capture.svelte";
  import { fruitItems } from "./helpers.js";

  let {
    onCapture,
    onValueChange,
    readOnly = false,
  }: {
    onCapture: (api: {
      setValue: (next: string[]) => void;
      setInputValue: (next: string) => void;
    }) => void;
    onValueChange?: (value: string[]) => void;
    readOnly?: boolean;
  } = $props();
</script>

<ComboboxRoot {readOnly} items={fruitItems} {onValueChange}>
  <ComboboxInput aria-label="Fruit" />
  <Capture {onCapture} />
</ComboboxRoot>
