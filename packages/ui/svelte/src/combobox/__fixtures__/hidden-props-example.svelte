<!-- `hiddenInputProps` on the bundled input. -->
<script lang="ts">
  import { Combobox, ComboboxInput } from "../index.js";
</script>

<Combobox name="fruit">
  <ComboboxInput
    aria-label="Fruit"
    hiddenInputProps={{ class: "native", "data-testid": "native" }}
  />
</Combobox>
