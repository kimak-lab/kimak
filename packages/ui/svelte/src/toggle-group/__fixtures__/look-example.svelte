<!-- A group whose look the test changes after mount. -->
<script lang="ts">
  import type { ToggleSize, ToggleVariant } from "@kimak/spec";
  import { ToggleGroup, ToggleGroupItem } from "../index.js";

  let { variant, size }: { variant?: ToggleVariant; size?: ToggleSize } = $props();
</script>

<ToggleGroup aria-label="Text alignment" {variant} {size}>
  <ToggleGroupItem value="left">left</ToggleGroupItem>
  <ToggleGroupItem value="right" size="sm">right</ToggleGroupItem>
</ToggleGroup>
