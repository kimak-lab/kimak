<!-- The value part with its children, or with nothing at all. -->
<script lang="ts">
  import { SelectRoot, SelectTrigger, SelectValue } from "../index.js";
  import { fruitItems } from "./helpers.js";

  let { custom = false, defaultValue }: { custom?: boolean; defaultValue?: string } = $props();
</script>

<SelectRoot {defaultValue} items={fruitItems}>
  <SelectTrigger aria-label="Fruit">
    {#if custom}
      <SelectValue>Custom</SelectValue>
    {:else}
      <SelectValue />
    {/if}
  </SelectTrigger>
</SelectRoot>
