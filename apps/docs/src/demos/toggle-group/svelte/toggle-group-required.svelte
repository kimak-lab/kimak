<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-svelte";

  let value = $state<string[]>(["week"]);

  // Pressing the pressed item asks for an empty value. Ignore it, so one item stays on.
  function setValue(next: string[]) {
    if (next.length > 0) value = next;
  }
</script>

<ToggleGroup aria-label="Calendar view" variant="outline" bind:value={() => value, setValue}>
  <ToggleGroupItem value="day">Day</ToggleGroupItem>
  <ToggleGroupItem value="week">Week</ToggleGroupItem>
  <ToggleGroupItem value="month">Month</ToggleGroupItem>
</ToggleGroup>
