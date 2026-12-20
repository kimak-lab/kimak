<!-- Two comboboxes: one without a size, and one with a size and a `data-size` in controlProps. -->
<script lang="ts">
  import { Combobox, ComboboxInput } from "../index.js";
</script>

<Combobox>
  <ComboboxInput aria-label="One" />
</Combobox>
<Combobox>
  <ComboboxInput
    aria-label="Two"
    size="sm"
    controlProps={{ class: "wrapper", "data-size": "md" }}
  />
</Combobox>
