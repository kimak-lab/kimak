<!-- A form whose combobox follows a `bind:value` of its parent. -->
<script lang="ts">
  import FormExample from "./form-example.svelte";

  let current = $state(["apple"]);
</script>

<FormExample bind:value={current} />
