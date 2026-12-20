<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-svelte";

  let value = $state<string[]>(["center"]);
</script>

<ToggleGroup aria-label="Text alignment" variant="outline" bind:value>
  <ToggleGroupItem value="left">Left</ToggleGroupItem>
  <ToggleGroupItem value="center">Center</ToggleGroupItem>
  <ToggleGroupItem value="right">Right</ToggleGroupItem>
</ToggleGroup>
<p class="text-sm text-muted-foreground">Alignment: {value[0] ?? "none"}.</p>
