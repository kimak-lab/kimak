<!-- A parent that owns the state through `checked` and `onCheckedChange`, without a binding. -->
<script lang="ts">
  import Example from "./example.svelte";

  let checked = $state(false);
</script>

<Example {checked} onCheckedChange={(next) => (checked = next)} />
<output>{String(checked)}</output>
