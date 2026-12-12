<script lang="ts">
  import type { CheckboxCheckedState } from "@kimak/spec";
  import { Checkbox } from "../index.js";

  let checked = $state<CheckboxCheckedState>(false);
</script>

<Checkbox aria-label="Accept terms" bind:checked />
<output>{String(checked)}</output>
<button type="button" onclick={() => (checked = "indeterminate")}>Mark some</button>
