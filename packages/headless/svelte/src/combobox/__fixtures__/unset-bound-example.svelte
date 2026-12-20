<!-- `bind:value`, `bind:inputValue`, and `bind:open` on variables that start undefined, so the
     combobox starts from its own defaults. -->
<script lang="ts">
  import Example from "./example.svelte";

  let value = $state<string[] | undefined>(undefined);
  let inputValue = $state<string | undefined>(undefined);
  let open = $state<boolean | undefined>(undefined);
</script>

<Example bind:value bind:inputValue bind:open />
<output>{`${JSON.stringify(value)}:${String(inputValue)}:${String(open)}`}</output>
