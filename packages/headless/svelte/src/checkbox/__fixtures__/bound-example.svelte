<script lang="ts">
  import type { CheckboxCheckedState } from "@kimak/core";
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";

  let checked = $state<CheckboxCheckedState>(false);
</script>

<form aria-label="Signup">
  <CheckboxRoot aria-label="Accept terms" name="terms" bind:checked>
    <CheckboxIndicator />
  </CheckboxRoot>
</form>
<output>{String(checked)}</output>
<button type="button" onclick={() => (checked = true)}>Check from outside</button>
