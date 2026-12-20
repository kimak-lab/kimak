<!-- `bind:inputValue` on the combobox, with every reported text recorded. -->
<script lang="ts">
  import Example from "./example.svelte";

  let { onInputValueChange }: { onInputValueChange: (text: string) => void } = $props();
  let text = $state("");
</script>

<Example bind:inputValue={text} {onInputValueChange} />
<output>{text}</output>
