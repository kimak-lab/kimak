<!-- An input whose `data-slot` the consumer sets. -->
<script lang="ts">
  import { Combobox, ComboboxInput } from "../index.js";
</script>

<Combobox>
  <ComboboxInput aria-label="Fruit" data-slot="custom" />
</Combobox>
