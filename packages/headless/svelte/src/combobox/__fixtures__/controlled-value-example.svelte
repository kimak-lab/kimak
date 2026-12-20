<!-- `bind:value` on the combobox, and a button that changes the value from outside. -->
<script lang="ts">
  import Example from "./example.svelte";

  let current = $state(["apple"]);
</script>

<Example bind:value={current} />
<output>{current.join(",")}</output>
<button type="button" onclick={() => (current = ["plum"])}>Plum from outside</button>
