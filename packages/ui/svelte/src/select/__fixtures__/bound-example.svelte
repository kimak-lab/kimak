<!-- `bind:value` and `bind:open` through the sugar root, on variables that start undefined. -->
<script lang="ts">
  import Example from "./example.svelte";

  let value = $state<string | undefined>(undefined);
  let open = $state<boolean | undefined>(undefined);
</script>

<Example bind:value bind:open />
<output>{`${String(value)}:${String(open)}`}</output>
<button type="button" onclick={() => (value = "plum")}>Plum from outside</button>
