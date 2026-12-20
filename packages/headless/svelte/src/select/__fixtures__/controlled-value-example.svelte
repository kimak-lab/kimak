<!-- `bind:value` on the select, and a button that changes the value from outside. -->
<script lang="ts">
  import Example from "./example.svelte";
  import { fruitItems } from "./helpers.js";

  let current = $state("apple");
</script>

<Example bind:value={current} items={fruitItems} />
<output>{current}</output>
<button type="button" onclick={() => (current = "plum")}>Plum from outside</button>
