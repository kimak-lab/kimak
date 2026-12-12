<!-- A parent that owns the value through `value` and `onValueChange`, without a binding. -->
<script lang="ts">
  import Example from "./example.svelte";

  let value = $state(["center"]);
</script>

<Example {value} onValueChange={(next) => (value = next)} />
<output>{value.join(",")}</output>
