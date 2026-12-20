<!-- A parent that hears every edit of the text and keeps its own: a function binding whose
     getter never changes. -->
<script lang="ts">
  import Example from "./example.svelte";

  let {
    onInputValueChange,
    kept = "fixed",
  }: { onInputValueChange: (text: string) => void; kept?: string } = $props();
</script>

<Example bind:inputValue={() => kept, onInputValueChange} />
