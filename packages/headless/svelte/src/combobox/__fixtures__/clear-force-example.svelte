<!-- A clear button that stays mounted, `hidden`, while there is nothing to clear. -->
<script lang="ts">
  import { ComboboxClear, ComboboxControl, ComboboxInput, ComboboxRoot } from "../index.js";
</script>

<ComboboxRoot>
  <ComboboxControl>
    <ComboboxInput aria-label="Fruit" />
    <ComboboxClear aria-label="Clear" forceMount />
  </ComboboxControl>
</ComboboxRoot>
