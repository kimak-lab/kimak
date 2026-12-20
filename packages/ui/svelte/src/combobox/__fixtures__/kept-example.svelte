<!-- A parent that hears every request and keeps its value: function bindings whose getters never
     change. -->
<script lang="ts">
  import Example from "./example.svelte";

  let {
    onValueChange,
    onOpenChange,
  }: { onValueChange: (value: string[]) => void; onOpenChange: (open: boolean) => void } = $props();
  const kept = ["apple"];
</script>

<Example bind:value={() => kept, onValueChange} bind:open={() => false, onOpenChange} />
