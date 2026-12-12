<!-- A parent that hears every request and keeps its state: a function binding whose getter never
     changes. -->
<script lang="ts">
  import type { CheckboxCheckedState } from "@kimak/core";
  import { CheckboxIndicator, CheckboxRoot } from "../index.js";

  let { onCheckedChange }: { onCheckedChange: (checked: CheckboxCheckedState) => void } = $props();
</script>

<form aria-label="Signup">
  <CheckboxRoot aria-label="Accept terms" name="terms" bind:checked={() => false, onCheckedChange}>
    <CheckboxIndicator />
  </CheckboxRoot>
</form>
