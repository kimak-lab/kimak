<!-- `bind:value` and `bind:open` on variables that start undefined, so the select starts from its
     own defaults. -->
<script lang="ts">
  import Example from "./example.svelte";
  import { fruitItems } from "./helpers.js";

  let value = $state<string | undefined>(undefined);
  let open = $state<boolean | undefined>(undefined);
</script>

<Example bind:value bind:open items={fruitItems} />
<output>{`${String(value)}:${String(open)}`}</output>
