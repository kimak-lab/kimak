<!-- A parent that hears every request and keeps its value: a function binding whose getter never
     changes. -->
<script lang="ts">
  import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from "../index.js";

  let { onValueChange }: { onValueChange: (value: string) => void } = $props();
  const kept = "pro";
</script>

<form aria-label="Plan form">
  <RadioGroupRoot aria-label="Plan" name="plan" bind:value={() => kept, onValueChange}>
    {#each ["free", "pro", "team"] as value (value)}
      <RadioGroupItem {value} aria-label={value}><RadioGroupIndicator /></RadioGroupItem>
    {/each}
  </RadioGroupRoot>
</form>
