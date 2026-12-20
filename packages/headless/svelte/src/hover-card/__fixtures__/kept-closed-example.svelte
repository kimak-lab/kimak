<!-- A parent that hears every request and keeps its value: a function binding whose getter never
     changes. -->
<script lang="ts">
  import Example from "./example.svelte";

  let { onOpenChange }: { onOpenChange: (open: boolean) => void } = $props();
</script>

<Example bind:open={() => false, onOpenChange} openDelay={0} />
