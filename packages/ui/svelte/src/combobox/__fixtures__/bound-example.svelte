<!-- `bind:value`, `bind:inputValue`, and `bind:open` through the sugar root, on variables that
     start undefined. -->
<script lang="ts">
  import Example from "./example.svelte";

  let value = $state<string[] | undefined>(undefined);
  let inputValue = $state<string | undefined>(undefined);
  let open = $state<boolean | undefined>(undefined);
</script>

<Example bind:value bind:inputValue bind:open />
<output>{`${JSON.stringify(value)}:${String(inputValue)}:${String(open)}`}</output>
<button type="button" onclick={() => (value = ["plum"])}>Plum from outside</button>
