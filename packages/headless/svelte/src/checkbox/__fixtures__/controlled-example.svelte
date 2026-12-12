<!-- A parent that owns the state through `checked` and `onCheckedChange`, without a binding. -->
<script lang="ts">
  import type { CheckboxCheckedState } from "@kimak/core";
  import Example from "./example.svelte";

  let checked = $state<CheckboxCheckedState>("indeterminate");
</script>

<Example {checked} onCheckedChange={(next) => (checked = next)} />
<output>{String(checked)}</output>
