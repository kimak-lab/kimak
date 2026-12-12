<script lang="ts">
  import type { CheckboxCheckedState } from "@kimak/core";
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";

  // Starts `undefined`: `bind:checked` must still receive every change.
  let checked = $state<CheckboxCheckedState | undefined>();
</script>

<CheckboxRoot aria-label="Accept terms" bind:checked>
  <CheckboxIndicator />
</CheckboxRoot>
<output>{String(checked)}</output>
