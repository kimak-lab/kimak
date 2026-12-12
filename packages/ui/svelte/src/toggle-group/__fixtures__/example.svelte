<script lang="ts">
  import { ToggleGroup, ToggleGroupItem, type ToggleGroupProps } from "../index.js";

  let props: Omit<ToggleGroupProps, "children"> = $props();
</script>

<ToggleGroup aria-label="Text alignment" {...props}>
  <ToggleGroupItem value="left">left</ToggleGroupItem>
  <ToggleGroupItem value="center">center</ToggleGroupItem>
  <ToggleGroupItem value="right" variant="default" size="sm">right</ToggleGroupItem>
</ToggleGroup>
