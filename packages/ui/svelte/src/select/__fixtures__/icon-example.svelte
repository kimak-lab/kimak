<!-- A trigger with an icon of its own. -->
<script lang="ts">
  import { Select, SelectTrigger, SelectValue } from "../index.js";
</script>

{#snippet chevron()}
  <svg data-testid="mine"></svg>
{/snippet}

<Select>
  <SelectTrigger aria-label="Fruit" icon={chevron}>
    <SelectValue />
  </SelectTrigger>
</Select>
