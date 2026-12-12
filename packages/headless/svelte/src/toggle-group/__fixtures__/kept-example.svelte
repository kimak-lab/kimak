<!-- A parent that hears every request and keeps its value: a function binding whose getter never
     changes. -->
<script lang="ts">
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";

  let { onValueChange }: { onValueChange: (value: string[]) => void } = $props();
  const kept = ["center"];
</script>

<ToggleGroupRoot aria-label="Text alignment" bind:value={() => kept, onValueChange}>
  {#each ["left", "center", "right"] as value (value)}
    <ToggleGroupItem {value}>{value}</ToggleGroupItem>
  {/each}
</ToggleGroupRoot>
