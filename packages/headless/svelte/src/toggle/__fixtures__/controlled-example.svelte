<!-- A parent that owns the state through `pressed` and `onPressedChange`, without a binding. -->
<script lang="ts">
  import Example from "./example.svelte";

  let pressed = $state(false);
</script>

<Example {pressed} onPressedChange={(next) => (pressed = next)} />
<output>{String(pressed)}</output>
