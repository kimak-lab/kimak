<!-- A combobox that is only an input, with the options of the bundled input passed as props. -->
<script lang="ts">
  import { Combobox, ComboboxInput, type ComboboxInputProps } from "../index.js";
  import { fruits } from "./fruits.js";

  let {
    defaultValue,
    ...inputProps
  }: Omit<ComboboxInputProps, "children"> & { defaultValue?: string[] } = $props();
</script>

<Combobox items={fruits} {defaultValue} name="fruit">
  <ComboboxInput aria-label="Fruit" {...inputProps} />
</Combobox>
